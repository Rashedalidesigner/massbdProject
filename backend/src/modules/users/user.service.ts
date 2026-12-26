import { User } from "./user.model.js";
import AppError from "../../utils/AppError.js";
import type { IUpdateUserProfile } from "./user.interface.js";
import cloudinary from "../../lib/cloudinary.js";

// ============================================
// CLOUDINARY IMAGE UPLOAD
// ============================================

const uploadImageToCloudinary = async (
  file: Express.Multer.File,
): Promise<{
  url: string;
  publicId: string;
}> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "messmate/users",
        resource_type: "image",
        transformation: [
          {
            width: 800,
            height: 800,
            crop: "limit",
            quality: "auto",
            fetch_format: "auto",
          },
        ],
      },
      (error, result) => {
        if (error || !result) {
          return reject(
            new AppError(500, "Profile image upload failed"),
          );
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      },
    );

    uploadStream.end(file.buffer);
  });
};

// ============================================
// CLOUDINARY IMAGE DELETE
// ============================================

const deleteCloudinaryImage = async (
  publicId?: string,
): Promise<void> => {
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Cloudinary image deletion failed:", error);
  }
};

// ============================================
// UPDATE MY PROFILE
// ============================================

const updateMyProfile = async (
  userId: string,
  payload: IUpdateUserProfile,
  file?: Express.Multer.File,
) => {
  const user = await User.findById(userId);

  if (!user || user.isDeleted) {
    throw new AppError(404, "User not found");
  }

  if (user.isBlocked || !user.isActive) {
    throw new AppError(403, "Your account is not active");
  }

  // ------------------------------------------
  // UPDATE BASIC PROFILE INFORMATION
  // ------------------------------------------

  if (payload.name !== undefined) {
    user.name = payload.name;
  }

  if (payload.profession !== undefined) {
    user.profession = payload.profession;
  }

  if (payload.institution !== undefined) {
    user.institution = payload.institution;
  }

  if (payload.gender !== undefined) {
    user.gender = payload.gender;
  }

  if (payload.preferredAreas !== undefined) {
    user.set("preferredAreas", payload.preferredAreas);
  }

  if (payload.budget !== undefined) {
    user.budget = payload.budget;
  }

  if (payload.preferences !== undefined) {
    user.preferences = payload.preferences;
  }

  // ------------------------------------------
  // UPLOAD NEW PROFILE IMAGE
  // ------------------------------------------

  let newImagePublicId: string | undefined;

  if (file) {
    const uploadedImage = await uploadImageToCloudinary(file);

    newImagePublicId = uploadedImage.publicId;

    const oldImagePublicId = user.profileImage?.publicId;

    user.profileImage = {
      url: uploadedImage.url,
      publicId: uploadedImage.publicId,
    };

    try {
      await user.save();
    } catch (error) {
      // Remove new image if database update fails
      await deleteCloudinaryImage(newImagePublicId);
      throw error;
    }

    // Delete old image after successful database update
    if (oldImagePublicId) {
      await deleteCloudinaryImage(oldImagePublicId);
    }
  } else {
    // Save profile data without changing the image
    await user.save();
  }

  // ------------------------------------------
  // RETURN UPDATED USER
  // ------------------------------------------

  const updatedUser = await User.findById(userId).select(
    "-password",
  );

  if (!updatedUser) {
    throw new AppError(404, "User not found");
  }

  return updatedUser;
};

// ============================================
// EXPORT
// ============================================

export const UserService = {
  updateMyProfile,
};
