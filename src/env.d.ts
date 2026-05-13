/// <reference types="astro/client" />

/**
 * Type declarations for Astro environment variables.
 *
 * PUBLIC_ variables are exposed to the client (browser) — safe to use in React components
 * loaded inside the Keystatic admin UI (/keystatic routes).
 *
 * Never add secret keys here — only PUBLIC_ vars.
 */
interface ImportMetaEnv {
  /**
   * Your Cloudinary cloud name.
   * Find it in your Cloudinary Dashboard: https://cloudinary.com/console
   * Example: "my-cloud-name"
   */
  readonly PUBLIC_CLOUDINARY_CLOUD_NAME: string;

  /**
   * The name of your Cloudinary unsigned upload preset.
   * Create it in: Cloudinary Dashboard → Settings → Upload → Upload Presets
   * Must be set to "Unsigned" mode.
   * Recommended name: "ivocorr_unsigned"
   * Restrict uploads to folder: "portfolio/"
   */
  readonly PUBLIC_CLOUDINARY_UPLOAD_PRESET: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
