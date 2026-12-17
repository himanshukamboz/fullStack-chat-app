import {create} from "zustand"
import { axiosInstance } from "../lib/axios"
import toast from "react-hot-toast"
import {io} from "socket.io-client"

const BASE_URL = import.meta.env.VITE_SERVER_URL;
export const useAuthStore = create((set,get)=>({
    authUser:null,
    isSigningUp:false,
    isLoggingIn:false,
    isUpdatingProfile:false,
    isCheckingAuth:true,
    isVerifying:false,
    onlineUsers:[],
    isRequestingEmailChange: false,
    isVerifyingEmailChange: false,
    socket:null,
    checkAuth: async()=>{
        try {
            const res = await axiosInstance.get('/auth/check')
            set({authUser:res.data})
            get().connectSocket()
        } catch (error) {
            console.log("Error in checkAuth:",error)
            set({authUser:null})
        }
        finally{
            set({isCheckingAuth:false})
        }
    },
    signup:async(data)=>{
        set({isSigningUp:true})
        try {
           const res = await axiosInstance.post("/auth/signup",data)
           toast.success(res?.data?.message || "Otp sent")
           return {success:true, email:data.email}
        } catch (error) {
            toast.error(error?.response?.data?.message||"something went wrong")
            return {success:false}
        }
        finally{
            set({isSigningUp:false})
        }
    },

    verifyOtp: async (data) => {
        set({ isVerifying: true });
        try {
          const res = await axiosInstance.post("/auth/verify-otp", data);
      
          set({ authUser: res.data });
          toast.success("Account verified successfully");
      
          get().connectSocket();
      
          return { success: true };
      
        } catch (error) {
          toast.error(error?.response?.data?.message || "Invalid OTP");
          return { success: false };
        } finally {
          set({ isVerifying: false });
        }
      },
    logout:async()=>{
        try {
            await axiosInstance.get('/auth/logout')
            set({authUser:null})
            toast.success("Logged out successfully")
            get().disconnectSocket()
        } catch (error) {
            toast.error(error?.response?.data?.message||"something went wrong")
        }
    },

    requestEmailChange: async (newEmail) => {
        set({ isRequestingEmailChange: true });
        try {
            const res = await axiosInstance.post("/auth/request-email-change", { newEmail });
            toast.success(res?.data?.message || "OTP sent to new email");
            return { success: true };
        } catch (error) {
            toast.error(error?.response?.data?.message || "something went wrong");
            return { success: false };
        } finally {
            set({ isRequestingEmailChange: false });
        }
    },
    
    verifyEmailChange: async (otp) => {
        set({ isVerifyingEmailChange: true });
        try {
            const res = await axiosInstance.post("/auth/verify-email-change", { otp });
            set({ authUser: res.data });
            toast.success("Email updated successfully");
            return { success: true };
        } catch (error) {
            toast.error(error?.response?.data?.message || "Invalid OTP");
            return { success: false };
        } finally {
            set({ isVerifyingEmailChange: false });
        }
    },

    login:async(data)=>{
        set({isLoggingIn:true})
        try {
            const res = await axiosInstance.post("/auth/login",data)
            set({authUser:res.data})
            toast.success("Logged in successfully")
            get().connectSocket()
        } catch (error) {
            
            toast.error(error?.response?.data?.message||"something went wrong")
        }
        finally{
            set({isLoggingIn:false})
        }
    },

    uploadProfile:async(data)=>{
        set({isUpdatingProfile:true})
        try {
            const res = await axiosInstance.put("/auth/update-profile",data)
            console.log(res.data)
            set({authUser:res.data})
            toast.success("Profile updated successfully");
        } catch (error) {
            toast.error(error?.response?.data?.message||"something went wrong")
        }
        finally{
            set({isUpdatingProfile:false})
        }
    },
    
    connectSocket: () => {
        const { authUser } = get();
        if (!authUser || get().socket) return;
    
        const socket = io(BASE_URL, {
            query: { userId: authUser._id },
        });
    
        set({ socket });
    
        socket.on("getOnlineUsers", (userIds) => {
            set({ onlineUsers: userIds });
        });
    },
    disconnectSocket: () => {
        const socket = get().socket;
        if (socket?.connected) socket.disconnect();
        set({ socket: null });
    },
}))