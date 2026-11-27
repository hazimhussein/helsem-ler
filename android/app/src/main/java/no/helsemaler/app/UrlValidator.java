package no.helsemaler.app;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.Locale;

/** Whitelist only deployed Google Apps Script /exec URLs, never /dev or arbitrary sites. */
public final class UrlValidator {
    private UrlValidator() { }

    public static boolean isValid(String input) {
        if (input == null) return false;
        String value = input.trim();
        if (value.isEmpty() || value.contains("\\") || value.contains("\n") || value.contains("\r")) return false;
        try {
            URI uri = new URI(value);
            if (!"https".equalsIgnoreCase(uri.getScheme())) return false;
            if (uri.getHost() == null || !"script.google.com".equals(uri.getHost().toLowerCase(Locale.ROOT))) return false;
            if (uri.getUserInfo() != null || uri.getPort() != -1 || uri.getFragment() != null) return false;
            String path = uri.getRawPath();
            if (path == null) return false;
            return path.matches("/macros/s/[A-Za-z0-9_-]+/exec/?")
                    || path.matches("/a/macros/[A-Za-z0-9.-]+/s/[A-Za-z0-9_-]+/exec/?");
        } catch (URISyntaxException ex) {
            return false;
        }
    }
}
