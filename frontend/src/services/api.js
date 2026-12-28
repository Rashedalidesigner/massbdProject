import axios from 'axios';
const api=axios.create({baseURL:import.meta.env.VITE_API_BASE_URL||'/api',withCredentials:true,timeout:20000,headers:{'Content-Type':'application/json'}});
api.interceptors.request.use(config=>{const token=localStorage.getItem('messmate_access_token');if(token)config.headers.Authorization=`Bearer ${token}`;return config});
api.interceptors.response.use(r=>r,async error=>{const original=error.config;if(error.response?.status===401&&!original?._retry&&!original.url?.includes('/auth/')){original._retry=true;try{const response=await api.post('/auth/refresh-token');const token=response.data?.data?.accessToken||response.data?.accessToken;if(token){localStorage.setItem('messmate_access_token',token);original.headers.Authorization=`Bearer ${token}`;return api(original)}}catch{localStorage.removeItem('messmate_access_token')}}return Promise.reject(error)});
export const unwrap=res=>res?.data?.data??res?.data;
export const errorMessage=err=>err?.response?.data?.message||err?.response?.data?.error?.message||err.message||'Something went wrong';
export default api;
