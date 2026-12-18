
"use strict";

document.addEventListener("DOMContentLoaded", async () => {

    const session = requireAuth("ADMIN");

    if (!session) return;

    const $ = id => document.getElementById(id);

    let accounts = [];
    let refreshing = false;
    let creating = false;
    let updating = false;
    let reportRequest = 0;

    $("profileName").textContent =
        session.username + " · ADMIN";

    $("logoutButton").addEventListener("click", logout);

    function element(tag, text, className) {

        const node = document.createElement(tag);

        if (text !== undefined) {
            node.textContent = text;
        }

        if (className) {
            node.className = className;
        }

        return node;
    }

    function showMessage(id, text, success = false) {

        $(id).textContent = text;

        $(id).className = success
            ? "alert alert-success"
            : "alert alert-error";
    }

    function hideMessage(id) {
        $(id).textContent = "";
        $(id).className = "alert hidden";
    }

    function formatNumber(value) {

        return Number(value).toLocaleString("en-IN");
    }

    function renderTable(id, rows, columns) {

        const body = $(id);

        body.replaceChildren();

        if (!rows.length) {

            const row = element("tr");

            const cell = element(
                "td", "No records available.", "empty-state"
            );

            cell.colSpan = columns.length;

            row.append(cell);
            body.append(row);

            return;
        }

        rows.forEach(item => {

            const row = element("tr");

            columns.forEach(column => {

                row.append(
                    element("td", column(item))
                );
            });

            body.append(row);
        });
    }

    // Banking overview

    async function loadOverview() {

        const data = await apiRequest(
            "/api/reports/overview"
        );

        $("totalBalance").textContent =
            formatCurrency(data.totalBalance);

        const fields = [
            "totalCustomers",
            "totalAccounts",
            "activeAccounts",
            "inactiveAccounts",
            "successfulOperations",
            "failedAttempts"
        ];

        fields.forEach(field => {

            $(field).textContent =
                formatNumber(data[field]);
        });

        const success = Number(data.successfulOperations);

        const failed = Number(data.failedAttempts);

        const total = success + failed;

        $("successRate").textContent = total > 0
            ? (success / total * 100).toFixed(2) + "%"
            : "—";
    }

    // Account management

    async function loadAccounts() {

        accounts = await apiRequest("/api/accounts");

        renderAccounts();
    }

    function renderAccounts() {

        const search =
            $("accountSearch").value.trim().toLowerCase();

        const status = $("statusFilter").value;

        const filtered = accounts.filter(account => {

            const matchesSearch = [
                account.accountId,
                account.accountNumber,
                account.customerName
            ].some(value =>
                String(value ?? "")
                    .toLowerCase()
                    .includes(search)
            );

            return matchesSearch &&
                (!status || account.status === status);
        });

        const body = $("accountsBody");

        body.replaceChildren();

        $("accountsEmpty").classList.toggle(
            "hidden", filtered.length > 0
        );

        $("accountsEmpty").textContent =
            "No matching accounts found.";

        filtered.forEach(account => {

            const row = element("tr");

            row.append(
                element("td", account.accountId),
                element("td", account.customerName),
                element("td", account.accountNumber),
                element("td", formatCurrency(account.balance))
            );

            const statusCell = element("td");

            statusCell.append(
                element(
                    "span",
                    account.status,
                    "status-pill " +
                    (account.status === "ACTIVE"
                        ? "status-active"
                        : "status-inactive")
                )
            );

            row.append(statusCell);

            const actions = element("td");

            const active = account.status === "ACTIVE";

            const statusButton = element(
                "button",
                active ? "Deactivate" : "Activate",
                "btn btn-small " +
                (active ? "btn-danger" : "btn-success")
            );

            statusButton.type = "button";

            statusButton.addEventListener("click", () => {

                updateStatus(
                    account,
                    active ? "INACTIVE" : "ACTIVE"
                );
            });

            const reportButton = element(
                "button",
                "Report",
                "btn btn-outline btn-small"
            );

            reportButton.type = "button";

            reportButton.style.margin = "4px";

            reportButton.addEventListener("click", () => {

                showAccountReport(account.accountId);
            });

            actions.append(statusButton, reportButton);

            row.append(actions);

            body.append(row);
        });
    }

    $("accountSearch").addEventListener(
        "input", renderAccounts
    );

    $("statusFilter").addEventListener(
        "change", renderAccounts
    );

    async function updateStatus(account, status) {

        if (updating) return;

        const confirmed = window.confirm(
            "Change account " +
            account.accountNumber +
            " to " + status + "?"
        );

        if (!confirmed) return;

        updating = true;

        hideMessage("adminMessage");

        let changed = false;

        try {

            await apiRequest(
                "/api/accounts/" +
                account.accountId + "/status",
                {
                    method: "PATCH",
                    body: { status }
                }
            );

            changed = true;

            await Promise.all([
                loadAccounts(),
                loadOverview()
            ]);

            showMessage(
                "adminMessage",
                "Account status updated successfully.",
                true
            );

        } catch (error) {

            showMessage(
                "adminMessage",
                changed
                    ? "Status updated, but refresh failed. Refresh the data."
                    : error.message
            );

        } finally {

            updating = false;
        }
    }

    // Account creation

    $("createAccountButton").addEventListener("click", () => {

        $("createAccountForm").reset();

        hideMessage("createMessage");

        $("createAccountModal").showModal();
    });

    $("cancelCreate").addEventListener("click", () => {

        if (!creating) {
            $("createAccountModal").close();
        }
    });

    $("createAccountModal").addEventListener(
        "cancel", event => {

            if (creating) event.preventDefault();
        }
    );

    $("createAccountForm").addEventListener(
        "submit", async event => {

            event.preventDefault();

            if (creating) return;

            creating = true;

            const button = event.target.querySelector(
                'button[type="submit"]'
            );

            button.disabled = true;
            button.textContent = "Creating...";

            hideMessage("createMessage");

            let created = false;

            try {

                await apiRequest("/api/accounts", {
                    method: "POST",
                    body: {
                        fullName:
                            $("customerName").value.trim(),
                        email:
                            $("customerEmail").value.trim(),
                        accountNumber:
                            $("newAccountNumber").value.trim()
                    }
                });

                created = true;

                $("createAccountModal").close();

                await Promise.all([
                    loadAccounts(),
                    loadOverview()
                ]);

                showMessage(
                    "adminMessage",
                    "Customer account created successfully.",
                    true
                );

            } catch (error) {

                showMessage(
                    created ? "adminMessage" : "createMessage",
                    created
                        ? "Account created, but refresh failed."
                        : error.message
                );

            } finally {

                creating = false;
                button.disabled = false;
                button.textContent = "Create account";
            }
        }
    );

    // Financial charts

    function renderChart(id, data, valueKey,
                         formatter, failed = false) {

        const container = $(id);

        container.replaceChildren();

        if (!data.length) {

            container.append(
                element(
                    "p",
                    "No transaction data available.",
                    "empty-state"
                )
            );

            return;
        }

        const maximum = Math.max(
            0,
            ...data.map(item => Number(item[valueKey]))
        );

        data.forEach(item => {

            const value = Number(item[valueKey]);

            const row = element(
                "div", undefined, "chart-row"
            );

            const label = element(
                "div", undefined, "chart-label"
            );

            label.append(
                element("strong", item.transactionType),
                element("span", formatter(value))
            );

            const track = element(
                "div", undefined, "chart-track"
            );

            const type = String(
                item.transactionType
            ).toLowerCase();

            const fill = element(
                "div",
                undefined,
                "chart-fill " +
                (failed ? "failed" : type)
            );

            fill.style.width = (
                maximum > 0
                    ? value / maximum * 100
                    : 0
            ) + "%";

            track.append(fill);

            row.append(label, track);

            container.append(row);
        });
    }

    async function loadSummary() {

        const data = await apiRequest(
            "/api/reports/summary"
        );

        renderChart(
            "volumeChart",
            data,
            "totalOperations",
            formatNumber
        );

        renderChart(
            "amountChart",
            data,
            "totalAmount",
            formatCurrency
        );

        renderTable("summaryBody", data, [
            item => item.transactionType,
            item => formatNumber(item.totalOperations),
            item => formatCurrency(item.totalAmount),
            item => formatCurrency(item.averageAmount),
            item => formatCurrency(item.minimumAmount),
            item => formatCurrency(item.maximumAmount)
        ]);
    }

    // Failed transaction reports

    async function loadFailedReports() {

        const data = await apiRequest(
            "/api/reports/failed"
        );

        renderChart(
            "failedChart",
            data,
            "totalFailures",
            formatNumber,
            true
        );

        renderTable("failedBody", data, [
            item => item.transactionType,
            item => formatNumber(item.totalFailures)
        ]);
    }

    // Daily transaction reports

    function localDate(date) {

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            date.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    const today = new Date();

    const weekAgo = new Date(today);

    weekAgo.setDate(weekAgo.getDate() - 6);

    $("startDate").value = localDate(weekAgo);

    $("endDate").value = localDate(today);

    async function loadDailyReports() {

        const startDate = $("startDate").value;

        const endDate = $("endDate").value;

        if (!startDate || !endDate || startDate > endDate) {

            throw new Error("Select a valid date range.");
        }

        const params = new URLSearchParams({
            startDate,
            endDate
        });

        $("dailyBody").replaceChildren();

        $("dailyEmpty").classList.remove("hidden");

        $("dailyEmpty").textContent = "Loading report...";

        try {

            const data = await apiRequest(
                "/api/reports/daily?" + params
            );

            $("dailyEmpty").classList.toggle(
                "hidden", data.length > 0
            );

            $("dailyEmpty").textContent =
                "No transactions in this date range.";

            if (data.length) {

                renderTable("dailyBody", data, [
                    item => item.transactionDate,
                    item => item.transactionType,
                    item => formatNumber(item.totalOperations),
                    item => formatCurrency(item.totalAmount)
                ]);
            }

        } catch (error) {

            $("dailyEmpty").textContent = error.message;

            throw error;
        }
    }

    $("dailyForm").addEventListener(
        "submit", async event => {

            event.preventDefault();

            const button = event.target.querySelector(
                'button[type="submit"]'
            );

            button.disabled = true;

            try {

                await loadDailyReports();

            } catch (error) {

                showMessage("adminMessage", error.message);

            } finally {

                button.disabled = false;
            }
        }
    );

    // Individual account reports

    async function showAccountReport(accountId) {

        const requestId = ++reportRequest;

        const container = $("accountReportContent");

        container.replaceChildren(
            element("p", "Loading report...", "empty-state")
        );

        $("reportModal").showModal();

        try {

            const data = await apiRequest(
                "/api/reports/account/" + accountId
            );

            if (requestId !== reportRequest) return;

            container.replaceChildren();

            const fields = [
                ["Account ID", data.accountId],
                ["Status", data.accountStatus],
                ["Current balance",
                    formatCurrency(data.currentBalance)],
                ["Total transactions",
                    formatNumber(data.totalTransactions)],
                ["Total deposits",
                    formatCurrency(data.totalDeposits)],
                ["Total withdrawals",
                    formatCurrency(data.totalWithdrawals)],
                ["Transfers sent",
                    formatCurrency(data.totalTransfersSent)],
                ["Transfers received",
                    formatCurrency(data.totalTransfersReceived)]
            ];

            fields.forEach(([label, value]) => {

                const row = element(
                    "div", undefined, "transaction-row"
                );

                row.append(
                    element("span", label),
                    element("strong", value)
                );

                container.append(row);
            });

        } catch (error) {

            if (requestId !== reportRequest) return;

            container.replaceChildren(
                element(
                    "p",
                    error.message,
                    "alert alert-error"
                )
            );
        }
    }

    $("closeReport").addEventListener("click", () => {

        $("reportModal").close();
    });

    $("reportModal").addEventListener("close", () => {

        reportRequest++;
    });

    // Refresh dashboard

    async function refreshDashboard() {

        if (refreshing) return;

        refreshing = true;

        $("refreshButton").disabled = true;

        hideMessage("adminMessage");

        try {

            const results = await Promise.allSettled([
                loadOverview(),
                loadAccounts(),
                loadSummary(),
                loadFailedReports(),
                loadDailyReports()
            ]);

            const failures = results.filter(
                result => result.status === "rejected"
            );

            if (failures.length) {

                showMessage(
                    "adminMessage",
                    "Some dashboard data could not be loaded: " +
                    failures.map(result =>
                        result.reason.message
                    ).join("; ")
                );
            }

        } finally {

            refreshing = false;

            $("refreshButton").disabled = false;
        }
    }

    $("refreshButton").addEventListener(
        "click", refreshDashboard
    );

    await refreshDashboard();
});
