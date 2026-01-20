"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { useQuota } from "@/lib/QuotaContext";
import { useModal } from "@/lib/ModalContext";

const SignInMenuItem: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const router = useRouter();

  const { quota } = useQuota();
  const { openAuthModal, setIsStripeModalOpen } = useModal();

  useEffect(() => {
    // Check auth session after mount
    const authSession = Cookies.get("auth_session");
    setIsAuthenticated(!!authSession);

    // Also get username
    const name = Cookies.get("username") ?? null;
    setUserName(name);
  }, []);

  useEffect(() => {
    const handleDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("click", handleDocClick);
    return () => document.removeEventListener("click", handleDocClick);
  }, []);

  const handleLogout = () => {
    Cookies.remove("auth_session");
    Cookies.remove("username");
    setUserName(null);
    setOpen(false);
    window.location.href = "/";
  };
  // Get the most current username from state or cookies
  const displayName = userName || (typeof window !== "undefined" ? Cookies.get("username") || "" : "");

  const initials = displayName
    ? displayName
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "";

  // Check if user is authenticated - either by isAuthenticated flag OR by having a username in cookies
  const hasUserInfo = isAuthenticated || !!displayName;

  return (
    <div className="relative z-50" ref={ref}>
      <button
        type="button"
        aria-label="Account menu"
        aria-expanded={open}
        onClick={() => {
          if (!hasUserInfo) {
            // If unauthenticated, prefer showing the compact menu when the "Sign In" text
            // is hidden (so the icon-only UI is shown). We detect that by checking the
            // computed style of the span that contains the text.
            if (typeof window !== "undefined") {
              const spanEl = spanRef.current;
              const spanVisible = spanEl ? window.getComputedStyle(spanEl).display !== "none" : true;
              if (!spanVisible) {
                setOpen((v) => !v);
                return;
              }
            }

            // Default: navigate to login on larger screens where the text is visible
            openAuthModal("login");
            return;
          }
          setOpen((v) => !v);
        }}
        style={{ cursor: "pointer" }}
        className="flex items-center gap-2 h-8 px-3 rounded-full p-1 md:p-2 hover:bg-[rgba(255,255,255,0.02)] transition cursor-pointer"
      >
        {hasUserInfo ? (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#CA9E4A] text-[#1C160C] font font-semibold flex items-center justify-center ">
              {initials}
            </div>
            <span className="hidden md:inline text-sm text-[#7F6B44] font-semibold">{displayName}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-full transition">
            <Image src="/images/signin.svg" alt="Sign In" width={20} height={20} />
            <span ref={spanRef} className="hidden md:inline text-sm text-[#7F6B44] font-semibold">
              Sign In
            </span>
          </div>
        )}
      </button>

      {open && !hasUserInfo ? (
        <div className="absolute right-0 mt-2 z-50" style={{ width: 160, height: 54 }}>
          <div
            style={{ width: 160, height: 54 }}
            className="bg-[#2E2513] rounded-[6px] p-3 flex items-center justify-center"
          >
            <button
              onClick={() => {
                setOpen(false);
                openAuthModal("login");
              }}
              className="w-[136px] h-[30px] rounded-[40px] bg-[#211B0E] text-[#7F6B44] font-semibold text-[14px] flex items-center justify-center"
              style={{
                paddingTop: 6,
                paddingBottom: 6,
                paddingLeft: 12,
                paddingRight: 12,
                gap: 8,
                fontFamily: "Quicksand, sans-serif",
              }}
            >
              Sign In
            </button>
          </div>
        </div>
      ) : (
        open && (
          <div
            className="absolute right-0 mt-2 w-56 md:w-64 bg-[#2E2513] rounded-lg shadow-lg p-3 z-50 text-white text-left"
            style={{ maxWidth: 180 }}
          >
            <div className="flex flex-col items-start">
              {/* User info */}
              <div className="flex flex-col items-start gap-3 mb-3 w-full">
                <div className="flex items-center gap-2">
                  <Image src="/images/signin.svg" alt="Sign In" width={20} height={20} />
                  <p
                    className="text-[#E5E3DC] text-base font-normal truncate max-w-[100px]"
                    title={displayName}
                  >
                    {displayName}
                  </p>
                </div>
                <div className="h-[1px] w-full bg-[#211B0E] my-1" />
                <div className="leading-tight text-left">
                  <p className="text-[#E5E3DC] text-sm font-normal">
                    You have <span className="font-bold">{quota ?? "0"} more </span> questions left
                  </p>
                </div>
              </div>

              {/* Buy More */}
              <button
                onClick={() => setIsStripeModalOpen(true)}
                className="text-[#CA9E4A] font-semibold mb-3 self-start hover:text-[#CA9E4A]/80 transition-colors"
              >
                Buy More
              </button>
              <div className="h-[1px] w-full bg-[#211B0E] my-1" />
              {/* Logout */}
              <button
                onClick={handleLogout}
                className="text-center font-semibold bg-[#211B0E] rounded-[40px] text-[#7F6B44] py-[6px] px-3 text-sm mt-2"
              >
                Logout
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
};

export default SignInMenuItem;
