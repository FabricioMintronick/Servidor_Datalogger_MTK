### VARIABLES DE ENTORNO

```
ENCRYPT_SALT_ROUNDS=10
MONGODB_HOST=localhost
MONGODB_PORT=27017
MONGODB_USERNAME=username
MONGODB_PASSWORD=password
MONGODB_DATABASE=db
JWT_AUTH_KEY=jwt_key
ENV=development
CORS_ORIGIN=http://localhost:3000
MQTT_HOST=localhost
MQTT_PORT=1883
MQTT_USERNAME=username
MQTT_PASSWORD=password
MQTT_SERVER_ID=server_id
MQTT_PROTOCOL=mqtt
MQTT_USE_TLS=false
MQTT_CLIENT_KEY_FILENAME=key_filename
MQTT_CLIENT_CERT_FILENAME=cert_filename
MQTT_CA_FILENAME=ca_filename
MQTT_TOPIC_LIST_FILENAME=TOPIC_LIST.json
SAVE_DATA_FREQUENCY_MS=5000
```

Las siguientes variables se utilizan para realizar la conexión con la base de datos:

```
MONGODB_HOST=localhost
MONGODB_PORT=27017
MONGODB_USERNAME=username
MONGODB_PASSWORD=password
MONGODB_DATABASE=db
```

Las siguientes variables indican parámetros clave para la configuración MQTT

```
MQTT_USE_TLS=false
MQTT_CLIENT_KEY_FILENAME=key_filename
MQTT_CLIENT_CERT_FILENAME=cert_filename
MQTT_CA_FILENAME=ca_filename
MQTT_TOPIC_LIST_FILENAME=TOPIC_LIST.json
```

Si MQTT_USE_TLS se establece en true, se deben especificar las variables MQTT_CLIENT_KEY_FILENAME, MQTT_CLIENT_CERT_FILENAME y MQTT_CA_FILENAME, cada variable debe ser el nombre del archivo certificado correspondiente.

La variable MQTT_TOPIC_LIST_FILENAME indica el archivo que contiene los tópicos a los cuales se va a suscribir. Adicionalmente, dentro de cada configuración de tópico se puede incluir el parámetro 'save' que indica si el dato que llegue a ese tópico debe almacenarse en la base de datos.

```
{
  "topics": [
    {
      "topic": "AKS/rotacion",
      "save": true
    },
    {
      "topic": "AKS/basculacion",
      "save": true
    },
    {
      "topic": "AKS/ETIQUETAS",
      "save": false
    }
  ]
}
```

La carpeta 'mqtt' tendrá la siguiente estructura entonces:
--- mqtt
--- tls
--- key_filename
--- cert_filename
--- ca_filename
--- TOPIC_LIST.json

La variable SAVE_DATA_FREQUENCY_MS es utilizada para indicar cada cuánto tiempo tiene permitido un tópico guardarse en la base de datos.

### Configurar cliente de correo electrónico

1. Ve a https://portal.azure.com

2. En el menú izquierdo, selecciona:
   "Microsoft Entra ID" (antes Azure Active Directory)

3. Luego ve a:
   "Registros de aplicaciones" > "Nuevo registro"

4. Completa:

   Nombre: Ej. "Nodemailer SMTP App"

   Tipo de cuenta: Generalmente "Cuentas en esta organización"

   URI de redireccionamiento: Si no tienes una web, usa: http://localhost

   Haz clic en Registrar

5. Después del registro, hay que copiar y guardar:

   clientId → aparece en la pantalla de resumen como "ID de aplicación (cliente)"

   tenantId → aparece como "ID del directorio (tenant)"

#### Crear clientSecret

1. Ve a la sección: "Certificados y secretos"

2. En "Secretos de cliente", haz clic en "Nuevo secreto de cliente"

3. Ponle un nombre y duración

4. Haz clic en Agregar

5. Copia el valor del secreto → este es tu clientSecret ✅
   ⚠️ Solo podrás verlo una vez

#### Conceder permisos con Microsoft Graph (aún en EntraID)

1. Ve a: "Permisos de API"

2. Haz clic en "Agregar permiso"

3. Elige Microsoft Graph

4. Luego Delegated permissions

5. Agrega:

   offline_access ✅ (para obtener refresh_token)

   SMTP.Send ✅ (para enviar correos)

   email

   openid

   profile

6. Haz clic en Agregar permisos

7. Haz clic en "Conceder consentimiento del administrador" (si eres admin)

#### Obtener refresh token y access (con Postman)

1. Hacer una solicitud GET a:

   ```
   https://login.microsoftonline.com/YOUR_TENANT_ID/oauth2/v2.0/authorize?client_id=YOUR_CLIENT_ID&response_type=code&redirect_uri=http://localhost&response_mode=query&scope=openid profile offline_access https://outlook.office.com/SMTP.Send
   ```

   No se debe recibir respuesta, solo el url de direccionamiento que tendrá el token code que se debe guardar.
   `http://localhost/?code=XXXXXX`
   Solo guardar code ya que tiene otros querys.

2. Hacer solicitud POST a `https://login.microsoftonline.com/YOUR_TENANT_ID/oauth2/v2.0/token` con body:
   ```
   client_id=YOUR_CLIENT_ID
   scope=https://outlook.office.com/SMTP.Send offline_access
   code=AUTHORIZATION_CODE
   redirect_uri=http://localhost
   grant_type=authorization_code
   client_secret=YOUR_CLIENT_SECRET
   ```
3. Guardar access token y refresh token de la respuesta recibida.

##### CUANDO COPIES EL CODIGO DEL REPOSITORIO TENER EN CUENTA LO SIGUIENTE:
   /services/mqtt
      actualmente lee el archivo /mqtt/TOPIC_LIST.json como string pero el contenido es un objeto json, cambiar el código o actualizar

   .env
      actualizar las credenciales porque falta del mqtt, mongodb y actualizar puerto de cors a 4000

   /bin/www
      el puerto debe ser 3000

   app.js
      el puerto debe ser 4000

   git clone https://<USUARIO>@github.com/cristophersalazarmintronick/perumin-api.git
      Enlace de ejemplo en caso no pueda clonar el repositorio