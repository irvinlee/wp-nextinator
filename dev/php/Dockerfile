ARG PHP_VERSION=7.4
FROM composer:2.11.4 AS composer

FROM php:${PHP_VERSION}-cli-alpine
RUN apk add --no-cache git unzip
COPY --from=composer /usr/bin/composer /usr/local/bin/composer
