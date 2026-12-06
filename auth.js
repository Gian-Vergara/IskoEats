(function() {
    const apiBase = "http://127.0.0.1:8080/api";
    const loginPage = "../Loginpage/index.html";

    function redirectForRole(role) {
        const pages = {
            ADMIN: "../AdminUIFinal/Admin.html",
            CUSTOMER: "../CustomerUIFinal/index.html",
            VENDOR: "../VendorUIFinal/index.html"
        };
        const page = pages[role];
        if (!page) {
            throw new Error("This account has an unsupported role.");
        }
        window.location.href = page;
    }

    async function readError(response) {
        let body = {};
        try {
            body = await response.json();
        } catch (error) {
            body = {};
        }
        const message =
            body.message ||
            body.detail ||
            body.title ||
            "The request could not be completed. Please try again.";
        const requestError = new Error(message);
        requestError.status = response.status;
        throw requestError;
    }

    async function getCsrfToken() {
        const response = await fetch(apiBase + "/auth/csrf", {
            credentials: "include"
        });
        if (!response.ok) {
            await readError(response);
        }
        const result = await response.json();
        return result.token;
    }

    async function api(path, options) {
        const requestOptions = Object.assign({}, options || {});
        const method = (requestOptions.method || "GET").toUpperCase();
        const headers = new Headers(requestOptions.headers || {});
        requestOptions.credentials = "include";
        requestOptions.method = method;

        if (method !== "GET" && method !== "HEAD" && method !== "OPTIONS") {
            headers.set("X-XSRF-TOKEN", await getCsrfToken());
        }

        if (
            requestOptions.body &&
            typeof requestOptions.body !== "string" &&
            !(requestOptions.body instanceof URLSearchParams) &&
            !(requestOptions.body instanceof FormData)
        ) {
            headers.set("Content-Type", "application/json");
            requestOptions.body = JSON.stringify(requestOptions.body);
        }
        requestOptions.headers = headers;

        const response = await fetch(apiBase + path, requestOptions);
        if (!response.ok) {
            await readError(response);
        }
        if (response.status === 204) {
            return null;
        }
        return response.json();
    }

    async function login(email, password) {
        const csrfToken = await getCsrfToken();
        const response = await fetch(apiBase + "/auth/login", {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                "X-XSRF-TOKEN": csrfToken
            },
            body: new URLSearchParams({ email: email, password: password })
        });
        if (!response.ok) {
            await readError(response);
        }
        return response.json();
    }

    async function requireRole(role) {
        try {
            const account = await api("/auth/me");
            if (account.role !== role) {
                redirectForRole(account.role);
                return null;
            }
            document.documentElement.classList.remove("auth-pending");
            return account;
        } catch (error) {
            if (error.status === 401) {
                window.location.href = loginPage;
                return null;
            }
            document.documentElement.classList.remove("auth-pending");
            throw error;
        }
    }

    async function logout() {
        await api("/auth/logout", { method: "POST" });
        window.location.href = loginPage;
    }

    window.IskoEatsAuth = {
        api: api,
        login: login,
        logout: logout,
        redirectForRole: redirectForRole,
        requireRole: requireRole
    };
})();
