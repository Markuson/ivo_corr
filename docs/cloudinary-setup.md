# Cloudinary Setup

How to create the Cloudinary account that stores the site's images and GIFs,
and connect it to the Keystatic admin.

1. Create a free account at https://cloudinary.com and verify the email.
2. Copy the **Cloud Name** from the dashboard.
3. Go to **Settings → Upload → Upload presets → Add upload preset** and set:
   - **Upload preset name:** for example `ivocorr_unsigned`.
   - **Signing Mode:** **Unsigned**. With a signed preset, uploads from the
     admin fail.
   - **Folder:** `portfolio`, to keep all uploads together.
4. Save the preset.
5. Set both values in `.env` for local development, and in Vercel →
   **Settings → Environment Variables** for the deployed site:

   ```bash
   PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
   PUBLIC_CLOUDINARY_UPLOAD_PRESET=ivocorr_unsigned
   ```

6. Redeploy. The values are inlined at build time.
