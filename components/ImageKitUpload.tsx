"use client";

import React, { useState, useRef, useEffect } from "react";
import { Icon } from "./SvgSprite";

interface ImageKitUploadProps {
  label?: string;
  folder?: string;
  currentUrl?: string;
  accept?: string;
  onUploaded: (url: string, fileType?: string) => void;
  onRemove?: () => void;
}

export function ImageKitUpload({
  label = "Category Image (ImageKit)",
  folder = "/categories",
  currentUrl = "",
  accept = "image/*",
  onUploaded,
  onRemove,
}: ImageKitUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(currentUrl);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [manualMode, setManualMode] = useState(false);
  const [manualInput, setManualInput] = useState(currentUrl);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPreviewUrl(currentUrl || "");
    setManualInput(currentUrl || "");
    if (!currentUrl) {
      setManualMode(false);
    }
  }, [currentUrl]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("fileName", file.name);
      formData.append("folder", folder);

      const res = await fetch("/api/imagekit/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to upload image to ImageKit.");
      }

      setPreviewUrl(data.url);
      setManualInput(data.url);
      onUploaded(data.url, data.fileType);
    } catch (err: any) {
      setUploadError(err.message || "Upload failed. Please try again.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemove = () => {
    setPreviewUrl("");
    setManualInput("");
    if (onRemove) onRemove();
    else onUploaded("");
  };

  const handleApplyManual = () => {
    const trimmed = manualInput.trim();
    setPreviewUrl(trimmed);
    onUploaded(trimmed);
    setManualMode(false);
  };

  const isVideo = previewUrl.match(/\.(mp4|webm|mov|m4v)(\?.*)?$/i);
  const inputId = `ik-upload-input-${folder.replace(/[^a-z0-9]/gi, "-")}`;

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "6px",
          gap: "8px",
          flexWrap: "wrap",
        }}
      >
        <label style={{ fontSize: "0.8rem", color: "#111111", fontWeight: 700 }}>
          {label}
        </label>
        <button
          type="button"
          onClick={() => setManualMode((prev) => !prev)}
          style={{
            background: "none",
            border: "none",
            color: "#5c5852",
            fontSize: "0.75rem",
            fontWeight: 700,
            cursor: "pointer",
            textDecoration: "underline",
          }}
        >
          {manualMode ? "Upload Image File" : "Paste ImageKit URL"}
        </button>
      </div>

      {manualMode ? (
        <div style={{ display: "flex", gap: "8px" }}>
          <input
            type="text"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder="https://ik.imagekit.io/..."
            style={{
              flex: 1,
              backgroundColor: "#FFFFFF",
              border: "1px solid rgba(17,17,17,0.16)",
              borderRadius: "10px",
              padding: "10px 12px",
              color: "#111111",
              fontSize: "0.85rem",
              boxSizing: "border-box",
            }}
          />
          <button
            type="button"
            onClick={handleApplyManual}
            style={{
              backgroundColor: "#111111",
              color: "#E8C99F",
              border: "none",
              borderRadius: "10px",
              padding: "0 16px",
              fontWeight: 700,
              fontSize: "0.8rem",
              cursor: "pointer",
            }}
          >
            Apply
          </button>
        </div>
      ) : previewUrl ? (
        <div
          style={{
            borderRadius: "12px",
            border: "1px solid rgba(17,17,17,0.14)",
            backgroundColor: "#FFFFFF",
            padding: "10px 12px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          {isVideo ? (
            <video
              src={previewUrl}
              autoPlay
              loop
              muted
              playsInline
              style={{
                width: "52px",
                height: "52px",
                objectFit: "cover",
                borderRadius: "8px",
                backgroundColor: "#F7F4EF",
              }}
            />
          ) : (
            <img
              src={previewUrl}
              alt="Category preview"
              style={{
                width: "52px",
                height: "52px",
                objectFit: "cover",
                borderRadius: "8px",
                backgroundColor: "#F7F4EF",
                border: "1px solid rgba(17,17,17,0.08)",
              }}
            />
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#065f46", marginBottom: "2px" }}>
              Image Ready (ImageKit)
            </div>
            <div
              style={{
                fontSize: "0.73rem",
                color: "#5c5852",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {previewUrl}
            </div>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            style={{
              background: "#fef2f2",
              border: "1px solid #fecaca",
              color: "#b91c1c",
              borderRadius: "8px",
              padding: "6px 10px",
              fontSize: "0.74rem",
              fontWeight: 700,
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            Remove
          </button>
        </div>
      ) : (
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            onChange={handleFileChange}
            style={{ display: "none" }}
            id={inputId}
          />
          <label
            htmlFor={inputId}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "18px 14px",
              border: "1.5px dashed rgba(17, 17, 17, 0.25)",
              borderRadius: "12px",
              backgroundColor: "#FFFFFF",
              cursor: uploading ? "wait" : "pointer",
              textAlign: "center",
              transition: "border-color 0.2s, background-color 0.2s",
            }}
          >
            {uploading ? (
              <span style={{ fontSize: "0.84rem", fontWeight: 700, color: "#111111" }}>
                Uploading image to ImageKit...
              </span>
            ) : (
              <>
                <Icon name="package" style={{ width: "22px", height: "22px", color: "#111111", marginBottom: "6px" }} />
                <div style={{ fontSize: "0.84rem", fontWeight: 700, color: "#111111" }}>
                  Click to upload image to ImageKit
                </div>
                <div style={{ fontSize: "0.72rem", color: "#5c5852", marginTop: "2px" }}>
                  JPG, PNG, WebP · Folder: {folder}
                </div>
              </>
            )}
          </label>
        </div>
      )}

      {uploadError && (
        <div style={{ marginTop: "6px", fontSize: "0.75rem", fontWeight: 600, color: "#b91c1c" }}>
          {uploadError}
        </div>
      )}
    </div>
  );
}
