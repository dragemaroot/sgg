# config backups
- create folder backups in storage
- add permissions to import/export
  ```
  gcloud projects add-iam-policy-binding else-correlativos \
    --member serviceAccount:else-correlativos@appspot.gserviceaccount.com \
    --role roles/datastore.importExportAdmin

gsutil iam ch serviceAccount:else-correlativos@appspot.gserviceaccount.com:admin \
    gs://else-correlativos.appspot.com
  ```
- create and config cron in cloud function
  
# Run in local

```bash
GOOGLE_APPLICATION_CREDENTIALS=$(pwd)"/keys/else-correlativos.json" firebase serve --only functions
```

# Crear un nuevo ambiente

- crear nuevo project firebase
- iniciar hosting
- iniciar functions
- iniciar storeage
- crear api calendar
- adicionar en el script deploy
- correr deploy
