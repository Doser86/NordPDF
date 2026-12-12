package no.nordpdf.common.util;

import static no.nordpdf.common.util.ValidationUtils.isCollectionEmpty;
import static no.nordpdf.common.util.ValidationUtils.isStringEmpty;

import no.nordpdf.common.model.oauth2.Provider;

public class ProviderUtils {

    public static boolean validateProvider(Provider provider) {
        if (provider == null) {
            return false;
        }

        if (isStringEmpty(provider.getClientId())) {
            return false;
        }

        if (isStringEmpty(provider.getClientSecret())) {
            return false;
        }

        if (isCollectionEmpty(provider.getScopes())) {
            return false;
        }

        return true;
    }
}
