import React, { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { Camera, Mail, User, Pencil, Check, X } from "lucide-react";
import OtpVerify from "../components/OtpVerify";

const ProfilePage = () => {
  const {
    isUpdatingProfile,
    authUser,
    uploadProfile,
    isRequestingEmailChange,
    requestEmailChange,
  } = useAuthStore();

  const [selectedImage, setSelectedImage] = useState(null);

  // Name editing state
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(authUser?.fullName || "");

  // Email editing state
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [emailInput, setEmailInput] = useState(authUser?.email || "");
  const [showOtpModal, setShowOtpModal] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const base64Image = reader.result;
      setSelectedImage(base64Image);
      await uploadProfile({ profilePic: base64Image });
    };
  };

  // ---- Name handlers ----
  const startEditingName = () => {
    setNameInput(authUser?.fullName || "");
    setIsEditingName(true);
  };

  const cancelEditingName = () => {
    setIsEditingName(false);
    setNameInput(authUser?.fullName || "");
  };

  const saveName = async () => {
    const trimmed = nameInput.trim();
    if (!trimmed || trimmed === authUser?.fullName) {
      setIsEditingName(false);
      return;
    }
    await uploadProfile({ name: trimmed });
    setIsEditingName(false);
  };

  // ---- Email handlers ----
  const startEditingEmail = () => {
    setEmailInput(authUser?.email || "");
    setIsEditingEmail(true);
  };

  const cancelEditingEmail = () => {
    setIsEditingEmail(false);
    setEmailInput(authUser?.email || "");
  };

  const saveEmail = async () => {
    const trimmed = emailInput.trim().toLowerCase();
    if (!trimmed || trimmed === authUser?.email) {
      setIsEditingEmail(false);
      return;
    }
    const result = await requestEmailChange(trimmed);
    if (result.success) {
      setShowOtpModal(true);
    }
  };

  const closeOtpModal = () => {
    setShowOtpModal(false);
    setIsEditingEmail(false);
    setEmailInput(authUser?.email || "");
  };

  return (
    <div className="h-screen pt-20">
      <div className="max-w-2xl mx-auto p-4 py-8">
        <div className="bg-base-300 rounded-xl p-6 space-y-8">
          <div className="text-center">
            <h1 className="text-2xl font-semibold">Profile</h1>
            <p className="mt-2">Your profile information</p>
          </div>

          {/* Upload Profile section */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <img
                src={selectedImage || authUser.profilePic || "/avatar.png"}
                alt="Profile"
                className="size-32 rounded-full object-cover border-4"
              />
              <label
                htmlFor="avatar-upload"
                className={`absolute bottom-0 right-0 bg-base-content hover:scale-105 p-2 rounded-full cursor-pointer transition-all duration-200 ${
                  isUpdatingProfile ? "animate-pulse pointer-evnts-none" : ""
                }`}
              >
                <Camera className="w-5 h-5 text-base-200" />
                <input
                  type="file"
                  id="avatar-upload"
                  className="hidden"
                  accept="image/*"
                  onChange={handleUpload}
                  disabled={isUpdatingProfile}
                />
              </label>
            </div>
            <p className="text-sm text-zinc-400">
              {isUpdatingProfile
                ? "Uploading...."
                : "Click on the camera icon to update your photo"}
            </p>
          </div>

          {/* UserInfo section */}
          <div className="space-y-6">
            {/* Full Name */}
            <div className="space-y-1.5">
              <div className="text-sm text-zinc-400 flex items-center gap-2">
                <User className="w-4 h-4" />
                Full Name
              </div>

              <div className="px-4 py-2.5 bg-base-200 rounded-lg border flex items-center justify-between gap-2">
                {isEditingName ? (
                  <>
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      disabled={isUpdatingProfile}
                      autoFocus
                      className="flex-1 bg-transparent focus:outline-none"
                    />
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={saveName}
                        disabled={isUpdatingProfile}
                        className="w-6 h-6 flex items-center justify-center bg-green-500/10 hover:bg-green-500/20 text-green-500 rounded-md transition-colors"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={cancelEditingName}
                        disabled={isUpdatingProfile}
                        className="w-6 h-6 flex items-center justify-center bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-md transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <span>{authUser?.fullName}</span>
                    <button
                      onClick={startEditingName}
                      disabled={isUpdatingProfile}
                      className="w-6 h-6 flex items-center justify-center bg-zinc-500/10 hover:bg-zinc-500/20 text-zinc-400 hover:text-zinc-200 rounded-md transition-colors shrink-0"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <div className="text-sm text-zinc-400 flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Email
              </div>

              <div className="px-4 py-2.5 bg-base-200 rounded-lg border flex items-center justify-between gap-2">
                {isEditingEmail ? (
                  <>
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      disabled={isRequestingEmailChange}
                      autoFocus
                      className="flex-1 bg-transparent focus:outline-none"
                    />
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={saveEmail}
                        disabled={isRequestingEmailChange}
                        className="w-6 h-6 flex items-center justify-center bg-green-500/10 hover:bg-green-500/20 text-green-500 rounded-md transition-colors"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={cancelEditingEmail}
                        disabled={isRequestingEmailChange}
                        className="w-6 h-6 flex items-center justify-center bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-md transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <span>{authUser?.email}</span>
                    <button
                      onClick={startEditingEmail}
                      disabled={isUpdatingProfile}
                      className="w-6 h-6 flex items-center justify-center bg-zinc-500/10 hover:bg-zinc-500/20 text-zinc-400 hover:text-zinc-200 rounded-md transition-colors shrink-0"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="mt-6 bg-base-300 rounded-xl p-6">
              <h2 className="text-lg font-medium  mb-4">Account Information</h2>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between py-2 border-b border-zinc-700">
                  <span>Member Since</span>
                  <span>{authUser.createdAt?.split("T")[0]}</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span>Account Status</span>
                  <span className="text-green-500">Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showOtpModal && (
        <OtpVerify
          email={emailInput}
          onClose={closeOtpModal}
          mode="email-change"
        />
      )}
    </div>
  );
};

export default ProfilePage;