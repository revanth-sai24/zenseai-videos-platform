"use client";

import { useEffect, useState } from "react";
import { setCookie, getCookie, removeCookie } from "@/lib/cookies";

export default function CookieDebug() {
  const [cookies, setCookies] = useState({});

  const refreshCookies = () => {
    const allCookies = {
      userId: getCookie("userId"),
      userEmail: getCookie("userEmail"),
      isLoggedIn: getCookie("isLoggedIn"),
      loginTime: getCookie("loginTime"),
    };
    setCookies(allCookies);
  };

  useEffect(() => {
    refreshCookies();
  }, []);

  const testSetCookie = () => {
    setCookie("testCookie", "testValue");
    refreshCookies();
  };

  const testRemoveCookie = () => {
    removeCookie("testCookie");
    refreshCookies();
  };

  return (
    <div className="p-4 border rounded bg-gray-50">
      <h3 className="font-bold mb-2">Cookie Debug</h3>
      <div className="space-y-2">
        {Object.entries(cookies).map(([key, value]) => (
          <div key={key}>
            <strong>{key}:</strong> {value || "null"}
          </div>
        ))}
      </div>
      <div className="mt-4 space-x-2">
        <button
          onClick={testSetCookie}
          className="px-3 py-1 bg-blue-900 text-white rounded"
        >
          Set Test Cookie
        </button>
        <button
          onClick={testRemoveCookie}
          className="px-3 py-1 bg-red-500 text-white rounded"
        >
          Remove Test Cookie
        </button>
        <button
          onClick={refreshCookies}
          className="px-3 py-1 bg-green-500 text-white rounded"
        >
          Refresh
        </button>
      </div>
    </div>
  );
}
