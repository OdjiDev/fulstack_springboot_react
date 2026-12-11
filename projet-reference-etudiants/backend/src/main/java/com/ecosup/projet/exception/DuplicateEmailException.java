package com.ecosup.projet.exception;

/**
 * Levée quand on tente de créer ou modifier un étudiant avec un email déjà utilisé.
 * Traduite en HTTP 409 (Conflict) par GlobalExceptionHandler.
 */
public class DuplicateEmailException extends RuntimeException {

    public DuplicateEmailException(String email) {
        super("Un étudiant utilise déjà l'email : " + email);
    }
}
