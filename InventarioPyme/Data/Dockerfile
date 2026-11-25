# Contenedor de la API (Slim 4) con Swagger en /docs
FROM php:8.4-apache

RUN apt-get update \
    && apt-get install -y --no-install-recommends git unzip libzip-dev \
    && docker-php-ext-install pdo_mysql zip \
    && a2enmod rewrite headers remoteip \
    && rm -rf /var/lib/apt/lists/*

# 8M para que quepan las fotos de entrega (la API igual las limita a 5 MB)
RUN printf 'display_errors=Off\nlog_errors=On\nexpose_php=Off\nupload_max_filesize=8M\npost_max_size=8M\n' > /usr/local/etc/php/conf.d/app.ini

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
COPY apache.conf /etc/apache2/sites-available/000-default.conf

WORKDIR /var/www/html

# primero las dependencias, asi no se reinstalan cada vez que cambia el codigo
COPY composer.json composer.lock* ./
RUN composer install --no-interaction --prefer-dist --no-progress --no-scripts --no-autoloader

COPY public ./public
COPY src ./src
COPY tests ./tests
COPY phpunit.xml ./
RUN composer dump-autoload --optimize \
    && mkdir -p storage/envios && chown -R www-data:www-data storage

EXPOSE 80
