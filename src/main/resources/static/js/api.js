
"use strict";

const SESSION_KEY = "bankflow_session";

function getSession() {
    try {
        const session = JSON.parse(
            sessionStorage.getItem(SESSION_KEY)
        );

        if (!session || !session.token ||
            Date.now() >= session.expiresAt) {
            clearSession();
            return null;
        }

        return session;
    } catch {
        clearSession();
        return null;
    }
}

function saveSession(data) {
    if (!data.token ||
        !["CUSTOMER", "ADMIN"].includes(data.role) ||
        !Number.isFinite(Number(data.expiresIn)) ||
        Number(data.expiresIn) <= 0) {
        throw new Error("Invalid authentication response.");
    }

    sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
            token: data.token,
            username: data.username,
            role: data.role,
            expiresAt: Date.now() +
                Number(data.expiresIn) * 1000
        })
    );
}

function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
}

function logout() {
    clearSession();
    window.location.replace("/login.html");
}

function redirectToDashboard(session) {
    window.location.replace(
        session.role === "ADMIN"
            ? "/admin.html"
            : "/dashboard.html"
    );
}

function requireAuth(requiredRole) {
    const session = getSession();

    if (!session) {
        window.location.replace("/login.html");
        return null;
    }

    if (requiredRole && session.role !== requiredRole) {
        redirectToDashboard(session);
        return null;
    }

    return session;
}

async function apiRequest(path, options = {}) {
    const {
        method = "GET",
        body,
        authenticated = true
    } = options;

    const headers = {
        "Accept": "application/json"
    };

    if (body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    if (authenticated) {
        const session = getSession();

        if (!session) {
            logout();
            throw new Error("Please sign in again.");
        }

        headers["Authorization"] =
            "Bearer " + session.token;
    }

    let response;

    try {
        response = await fetch(path, {
            method,
            headers,
            cache: "no-store",
            body: body === undefined
                ? undefined
                : JSON.stringify(body)
        });
    } catch {
        throw new Error(
            "Unable to connect to the server. " +
            "Please check your connection."
        );
    }

    const text = await response.text();

    let data = null;

    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = null;
        }
    }

    if (!response.ok) {
        if (response.status === 401 && authenticated) {
            logout();
        }

        const error = new Error(
            data?.message ||
            data?.error ||
            `Request failed (${response.status}).`
        );

        error.status = response.status;
        error.errorCode = data?.errorCode;

        throw error;
    }

    return data;
}

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(Number(amount));
}
