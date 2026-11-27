package no.helsemaler.app;

import org.junit.Test;
import static org.junit.Assert.*;

public class UrlValidatorTest {
    @Test public void acceptsDeployedScript() {
        assertTrue(UrlValidator.isValid("https://script.google.com/macros/s/AKfycb123_ABC/exec"));
        assertTrue(UrlValidator.isValid("https://script.google.com/macros/s/AKfycb123/exec?authuser=0"));
        assertTrue(UrlValidator.isValid("https://script.google.com/a/macros/example.com/s/AKfycb123/exec"));
    }
    @Test public void rejectsUnsafeUrl() {
        assertFalse(UrlValidator.isValid("http://script.google.com/macros/s/ABC/exec"));
        assertFalse(UrlValidator.isValid("https://script.google.com.evil.test/macros/s/ABC/exec"));
        assertFalse(UrlValidator.isValid("https://evil.test@script.google.com/macros/s/ABC/exec"));
        assertFalse(UrlValidator.isValid("https://script.google.com/macros/s/ABC/dev"));
        assertFalse(UrlValidator.isValid("https://script.google.com/macros/s/ABC/exec/evil"));
        assertFalse(UrlValidator.isValid("https://script.google.com:443/macros/s/ABC/exec"));
        assertFalse(UrlValidator.isValid("https://script.google.com/macros/s/ABC/exec#fragment"));
        assertFalse(UrlValidator.isValid("https://script.googleusercontent.com/macros/s/ABC/exec"));
        assertFalse(UrlValidator.isValid(null));
    }
}
