package com.ecosup.projet.exception;

/**
 * Levée quand une ressource demandée n'existe pas (id inconnu).
 * Traduite en HTTP 404 par GlobalExceptionHandler.
 */
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
