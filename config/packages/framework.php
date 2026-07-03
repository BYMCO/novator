<?php

use Symfony\Config\FrameworkConfig;
use Symfony\Config\DoctrineConfig;
use Symfony\Config\SecurityConfig;

return static function (FrameworkConfig $framework, DoctrineConfig $doctrine, SecurityConfig $security) {
    $framework
        ->secret('%env(APP_SECRET)%')
        ->httpMethodOverride(false)
        ->sessions()
            ->handler(id: 'session.handler.native_file')
            ->cookie()
                ->httpOnly(true)
                ->sameSite('lax')
            ->end()
        ->end()
        ->serializer()
            ->format('json')
        ->end()
        ->validation()
            ->enableAnnotationMapping(true)
        ->end()
        ->router()
            ->utf8(true)
        ->end();

    $doctrine
        ->dbal()
            ->url('%env(resolve:DATABASE_URL)%')
        ->end()
        ->orm()
            ->autoMapping(true)
        ->end();

    $security
        ->hashers()
            ->algorithm('auto')
        ->end()
        ->firewalls()
            ->dev()
                ->pattern('^/(_(profiler|wdt)|css|images|js)/')
                ->security(false)
            ->end()
            ->main()
                ->stateless(true)
                ->entryPoint('jwt')
            ->end()
        ->end()
        ->accessControl()
            ->path('^/api/auth')
                ->roles('PUBLIC_ACCESS')
            ->end()
            ->path('^/api/')
                ->roles('ROLE_USER')
            ->end()
        ->end();
};
