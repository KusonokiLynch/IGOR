package com.igor.shared;

import java.time.ZoneId;

/** Zona horaria única de la aplicación, para no depender de la zona del servidor. */
public final class Zona {

    public static final ZoneId APP = ZoneId.of("America/Bogota");

    private Zona() {
    }
}
