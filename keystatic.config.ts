import { config, singleton, collection, fields } from '@keystatic/core';

export default config({
  // Use 'local' in development to avoid consuming GitHub API quota.
  // In production (Vercel), override to 'github' via env vars.
  storage: {
    kind: 'local',
  },

  singletons: {
    globalSettings: singleton({
      label: 'Global Settings (About Me & Contact)',
      path: 'src/content/global-settings/',
      format: { data: 'json' },
      schema: {
        // --- About Me section ---
        name: fields.text({
          label: 'Full Name',
          description: 'The artist full display name.',
          validation: { isRequired: true, length: { min: 2, max: 100 } },
        }),
        role: fields.text({
          label: 'Role / Tagline',
          description: 'Short professional tagline, e.g. "Motion Designer & Animator".',
          validation: { isRequired: true, length: { min: 2, max: 120 } },
        }),
        bio: fields.text({
          label: 'About Me (Biography)',
          multiline: true,
          description: 'Short biography shown on the homepage and contact section.',
          validation: { isRequired: true, length: { min: 10, max: 2000 } },
        }),

        // --- Contact Info section ---
        email: fields.text({
          label: 'Contact Email',
          description: 'Public contact email address.',
          validation: { isRequired: true, length: { min: 5, max: 255 } },
        }),
        linkedinUrl: fields.url({
          label: 'LinkedIn URL',
          description: 'Full LinkedIn profile URL (optional).',
        }),
        instagramUrl: fields.url({
          label: 'Instagram URL',
          description: 'Full Instagram profile URL (optional).',
        }),
        vimeoUrl: fields.url({
          label: 'Vimeo URL',
          description: 'Full Vimeo profile URL (optional).',
        }),
      },
    }),
  },

  collections: {
    projects: collection({
      label: 'Projects',
      slugField: 'title',
      path: 'src/content/projects/*',
      format: { data: 'json' },
      schema: {
        // --- Core fields ---
        title: fields.slug({
          name: {
            label: 'Project Title',
            description: 'The project name. Used as the URL slug.',
            validation: { isRequired: true, length: { min: 2, max: 120 } },
          },
        }),
        description: fields.text({
          label: 'Short Description',
          multiline: true,
          description: 'Brief description shown in the portfolio grid.',
          validation: { isRequired: true, length: { min: 10, max: 500 } },
        }),
        client: fields.text({
          label: 'Client Name',
          description: 'Name of the client or brand this project was made for (optional).',
        }),
        year: fields.integer({
          label: 'Year',
          description: 'Year the project was completed.',
        }),

        // --- Primary media (framerate.tv) ---
        // ARCHITECTURE: Store only the framerate.tv video ID (not full URL).
        // The component assembles the embed URL: https://app.framerate.tv/videos/{framerateId}
        framerateId: fields.text({
          label: 'framerate.tv Video ID',
          description:
            'The unique video identifier from framerate.tv (e.g. "abc123"). Do NOT paste the full URL.',
          validation: { length: { min: 1, max: 200 } },
        }),

        // --- Static thumbnail (WebP/JPG/PNG) ---
        // ARCHITECTURE: Store only the Cloudinary public_id (not full URL).
        // The component assembles: https://res.cloudinary.com/{cloud}/{public_id}
        // TODO Story 1.4: This plain text field will gain a custom CloudinaryUploadField
        // React component that uploads directly to Cloudinary and captures the public_id.
        thumbnailId: fields.text({
          label: 'Thumbnail Cloudinary ID',
          description:
            'The Cloudinary public_id of the static thumbnail image (e.g. "portfolio/my-project-thumb"). Do NOT paste the full URL.',
          validation: { isRequired: true, length: { min: 1, max: 300 } },
        }),

        // --- Hover / gallery GIF array ---
        // ARCHITECTURE: Array of Cloudinary public_ids for animated GIFs.
        // TODO Story 1.4: Each item in this array will use a custom CloudinaryUploadField
        // React component — Ivan drags GIF → uploads to Cloudinary → public_id stored.
        // Max file size: 15MB enforced by the Cloudinary Upload Widget.
        gifIds: fields.array(
          fields.text({
            label: 'GIF Cloudinary ID',
            description: 'Cloudinary public_id of an animated GIF (e.g. "portfolio/my-project-hover").',
            validation: { isRequired: true, length: { min: 1, max: 300 } },
          }),
          {
            label: 'Hover GIFs (Cloudinary IDs)',
            description:
              'Add the Cloudinary public_id for each animated GIF. Max file size: 15MB per GIF. Use framerate.tv for larger video files.',
            itemLabel: (props) => props.fields.value.value || 'GIF ID',
          },
        ),

        // --- Optional long description / intro text ---
        intro: fields.text({
          label: 'Long Description / Intro (optional)',
          multiline: true,
          description: 'Extended description shown on the project detail page.',
          validation: { length: { max: 3000 } },
        }),

        // --- Display order ---
        order: fields.integer({
          label: 'Display Order',
          description: 'Lower numbers appear first in the grid.',
          defaultValue: 100,
        }),
      },
    }),
  },
});
