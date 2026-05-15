# Guía de Configuración de Cloudinary

Esta guía te ayudará a crear una cuenta gratuita en Cloudinary y configurarla para que puedas subir imágenes y videos desde tu panel de administración sin necesidad de conocimientos técnicos.

## 1. Crear una cuenta en Cloudinary

1. Ve a [Cloudinary.com](https://cloudinary.com/).
2. Haz clic en el botón **"Sign Up for Free"** (Registrarse gratis).
3. Rellena el formulario con tus datos o regístrate usando Google/GitHub.
   *(Nota: El plan "Free" es extremadamente generoso y será más que suficiente para tu portafolio).*
4. Si te lo piden, verifica tu cuenta a través del correo electrónico que te enviarán.

## 2. Encontrar tu "Cloud Name"

El **Cloud Name** es el identificador único de tu nube privada. Lo necesitaremos para conectar la página web con Cloudinary.

1. Inicia sesión en tu cuenta de Cloudinary.
2. En la pantalla principal (Programmable Media / Dashboard), busca en la tarjeta de información o arriba a la derecha un apartado que dice **"Cloud Name"**.
3. Haz clic en el icono de copiar al lado de tu Cloud Name y guárdalo (suele ser una mezcla de letras y números, o el nombre de tu empresa, por ejemplo: `dp1xzwab`).

## 3. Crear el "Upload Preset" (Permiso de subida)

Para que el panel de administración pueda subir las imágenes directamente de forma segura pero sin requerir código complejo, necesitamos crear un "Preset de subida" en modo abierto.

1. En tu panel de Cloudinary, haz clic en el **icono de la rueda dentada (Settings / Configuración)** situado en la esquina inferior izquierda.
2. En el menú superior de esa página, selecciona la pestaña **"Upload"**.
3. Desplázate hacia abajo hasta encontrar la sección que dice **"Upload presets"**.
4. Haz clic en el texto/botón que dice **"Add upload preset"**.
5. Rellena los campos **EXACTAMENTE** de esta forma:
   - **Upload preset name:** Escribe un nombre como `ivocorr_unsigned`.
   - **Signing Mode:** ⚠️ **¡MUY IMPORTANTE!** Despliega este menú y asegúrate de seleccionar **"Unsigned"**. Si se queda en "Signed", no podrás subir fotos desde el panel.
   - **Folder:** Escribe `portfolio` (esto hará que todo lo que subas se guarde siempre ordenado dentro de esta carpeta, en lugar de mezclarse en la raíz).
6. Finalmente, haz clic en el botón verde **"Save"** (Guardar) situado en la parte superior derecha.

---

### ¿Qué datos necesitas guardar o enviarle a tu desarrollador?

Una vez completados estos pasos, deberás tener a mano estos dos datos clave para que todo funcione:

1. **Tu Cloud Name:** (Ej: `dp1xzwab`)
2. **Tu Upload Preset Name:** (Ej: `ivocorr_unsigned`)

¡Y listo! Con esto la plataforma estará completamente conectada para almacenar y distribuir tus recursos multimedia a máxima velocidad mundial.
