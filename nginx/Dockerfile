# Utiliser l'image officielle Nginx
FROM nginx:alpine

# Copier le fichier de config Nginx
COPY default.conf /etc/nginx/conf.d/default.conf

# Exposer le port 80
EXPOSE 80

# Démarrer Nginx en premier plan
CMD ["nginx", "-g", "daemon off;"]
