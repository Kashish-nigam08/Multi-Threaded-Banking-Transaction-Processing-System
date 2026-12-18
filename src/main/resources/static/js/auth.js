
"use strict";

document.addEventListener("DOMContentLoaded", () => {

    const existingSession = getSession();

    if (existingSession) {
        redirectToDashboard(existingSession);
        return;
    }

    const loginForm =
        document.getElementById("loginForm");

    const registerForm =
        document.getElementById("registerForm");

    const message =
        document.getElementById("authMessage");

    function showMessage(text, success = false) {
        message.textContent = text;

        message.className = success
            ? "alert alert-success"
            : "alert alert-error";
    }

    function hideMessage() {
        message.className = "alert hidden";
        message.textContent = "";
    }

    function setLoading(form, loading, label) {
        const button =
            form.querySelector('button[type="submit"]');

        button.disabled = loading;
        button.textContent = label;
    }

    document.querySelectorAll(".password-toggle")
        .forEach(button => {

            button.addEventListener("click", () => {

                const input = document.getElementById(
                    button.dataset.target
                );

                const visible =
                    input.type === "password";

                input.type = visible
                    ? "text"
                    : "password";

                button.textContent = visible
                    ? "Hide"
                    : "Show";

                button.setAttribute(
                    "aria-label",
                    visible
                        ? "Hide password"
                        : "Show password"
                );
            });
        });

    if (loginForm) {

        if (sessionStorage.getItem(
            "bankflow_registered"
        )) {
            sessionStorage.removeItem(
                "bankflow_registered"
            );

            showMessage(
                "Registration successful. Please sign in.",
                true
            );
        }

        loginForm.addEventListener(
            "submit", async event => {

                event.preventDefault();
                hideMessage();

                const username = document
                    .getElementById("username")
                    .value.trim();

                const password = document
                    .getElementById("password")
                    .value;

                setLoading(
                    loginForm, true, "Signing in..."
                );

                try {
                    const data = await apiRequest(
                        "/api/auth/login",
                        {
                            method: "POST",
                            authenticated: false,
                            body: { username, password }
                        }
                    );

                    saveSession(data);

                    redirectToDashboard(getSession());

                } catch (error) {
                    showMessage(error.message);

                    setLoading(
                        loginForm, false, "Sign in"
                    );
                }
            }
        );
    }

    if (registerForm) {

        registerForm.addEventListener(
            "submit", async event => {

                event.preventDefault();
                hideMessage();

                const fullName = document
                    .getElementById("fullName")
                    .value.trim();

                const email = document
                    .getElementById("email")
                    .value.trim();

                const username = document
                    .getElementById("username")
                    .value.trim();

                const password = document
                    .getElementById("password")
                    .value;

                const confirmPassword = document
                    .getElementById("confirmPassword")
                    .value;

                if (!fullName || !username) {
                    showMessage(
                        "Please enter valid registration details."
                    );
                    return;
                }

                if (password !== confirmPassword) {
                    showMessage("Passwords do not match.");
                    return;
                }

                if (new TextEncoder()
                    .encode(password).length > 72) {
                    showMessage(
                        "Password exceeds the maximum allowed length."
                    );
                    return;
                }

                setLoading(
                    registerForm,
                    true,
                    "Creating account..."
                );

                try {
                    await apiRequest(
                        "/api/auth/register",
                        {
                            method: "POST",
                            authenticated: false,
                            body: {
                                fullName,
                                email,
                                username,
                                password
                            }
                        }
                    );

                    sessionStorage.setItem(
                        "bankflow_registered", "true"
                    );

                    window.location.replace(
                        "/login.html"
                    );

                } catch (error) {
                    showMessage(error.message);

                    setLoading(
                        registerForm,
                        false,
                        "Create account"
                    );
                }
            }
        );
    }
});
