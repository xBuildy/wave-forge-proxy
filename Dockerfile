FROM denoland/deno:alpine-2.0.6
WORKDIR /app
COPY server.js .
EXPOSE 8080
ENV TARGET_ORIGIN=https://build-wave-forge.base44.app
CMD ["run", "--allow-net", "--allow-env", "server.js"]
