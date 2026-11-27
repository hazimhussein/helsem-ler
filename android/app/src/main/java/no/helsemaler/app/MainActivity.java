package no.helsemaler.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import androidx.browser.customtabs.CustomTabColorSchemeParams;
import androidx.browser.customtabs.CustomTabsIntent;

public class MainActivity extends Activity {
    private static final String SETTINGS = "private_settings";
    private static final String URL_KEY = "webapp_url";
    private EditText urlField;
    private TextView hintText;
    private Button changeButton;
    private String savedUrl;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        // API 35 edge-to-edge: keep controls clear of status/navigation bars.
        if (Build.VERSION.SDK_INT >= 30) {
            View root = findViewById(R.id.root);
            root.setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars());
                view.setPadding(dp(24) + bars.left, dp(20) + bars.top,
                        dp(24) + bars.right, dp(20) + bars.bottom);
                return insets;
            });
            root.requestApplyInsets();
        }

        urlField = findViewById(R.id.url_field);
        hintText = findViewById(R.id.hint_text);
        changeButton = findViewById(R.id.change_button);
        Button openButton = findViewById(R.id.open_button);
        SharedPreferences prefs = getSharedPreferences(SETTINGS, MODE_PRIVATE);
        savedUrl = prefs.getString(URL_KEY, "");

        openButton.setOnClickListener(view -> saveAndOpen());
        changeButton.setOnClickListener(view -> showEditMode());

        if (UrlValidator.isValid(savedUrl)) {
            showReadyMode();
            // Only open automatically on a fresh launch, never on onResume():
            // returning from Chrome must not reopen the tab in a loop.
            if (savedInstanceState == null) openCustomTab(savedUrl);
        } else {
            savedUrl = "";
            showEditMode();
        }
    }

    private int dp(int px) {
        return Math.round(px * getResources().getDisplayMetrics().density);
    }

    private void showEditMode() {
        urlField.setVisibility(View.VISIBLE);
        urlField.setText(savedUrl);
        hintText.setText(R.string.url_hint);
        changeButton.setVisibility(View.GONE);
    }

    private void showReadyMode() {
        urlField.setVisibility(View.GONE);
        hintText.setText(R.string.url_saved);
        changeButton.setVisibility(View.VISIBLE);
    }

    private void saveAndOpen() {
        String url = urlField.getVisibility() == View.VISIBLE
                ? urlField.getText().toString().trim() : savedUrl;
        if (!UrlValidator.isValid(url)) {
            urlField.setVisibility(View.VISIBLE);
            urlField.setError(getString(R.string.invalid_url));
            Toast.makeText(this, R.string.invalid_url, Toast.LENGTH_LONG).show();
            return;
        }
        savedUrl = url;
        getSharedPreferences(SETTINGS, MODE_PRIVATE).edit().putString(URL_KEY, url).apply();
        showReadyMode();
        openCustomTab(url);
    }

    private void openCustomTab(String url) {
        // Chrome Custom Tabs shares browser login cookies. Do NOT embed Google
        // sign-in in WebView, or expose Google tokens to the Android app.
        CustomTabColorSchemeParams colors = new CustomTabColorSchemeParams.Builder()
                .setToolbarColor(Color.rgb(11, 79, 80)).build();
        CustomTabsIntent tab = new CustomTabsIntent.Builder()
                .setShowTitle(true)
                .setDefaultColorSchemeParams(colors)
                .build();
        try {
            tab.launchUrl(this, Uri.parse(url));
        } catch (ActivityNotFoundException | SecurityException error) {
            Toast.makeText(this, R.string.no_browser, Toast.LENGTH_LONG).show();
        }
    }
}
