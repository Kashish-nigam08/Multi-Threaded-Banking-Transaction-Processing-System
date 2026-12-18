
"use strict";

document.addEventListener("DOMContentLoaded", async () => {

    const session = requireAuth("CUSTOMER");

    if (!session) return;

    const $ = id => document.getElementById(id);

    let accounts = [];
    let selectedAccountId = null;
    let currentPage = 0;
    let totalPages = 0;
    let currentAction = null;
    let transactionAccountId = null;
    let pendingTransaction = null;
    let historyRequest = 0;
    let transactionBusy = false;
    let accountBusy = false;

    $("profileName").textContent = session.username;

    $("welcomeMessage").textContent =
        "Welcome back, " + session.username;

    $("logoutButton").addEventListener("click", logout);

    function showMessage(id, text, success = false) {
        const element = $(id);

        element.textContent = text;

        element.className = success
            ? "alert alert-success"
            : "alert alert-error";
    }

    function hideMessage(id) {
        $(id).className = "alert hidden";
        $(id).textContent = "";
    }

    function setLoading(formId, loading, label) {
        const form = $(formId);

        form.querySelectorAll("button").forEach(button => {
            button.disabled = loading;
        });

        form.querySelector(
            'button[type="submit"]'
        ).textContent = label;
    }

    function createElement(tag, text, className) {
        const element = document.createElement(tag);

        if (text !== undefined) {
            element.textContent = text;
        }

        if (className) {
            element.className = className;
        }

        return element;
    }

    function getSelectedAccount() {
        return accounts.find(account =>
            account.accountId === selectedAccountId
        );
    }

    function renderAccounts() {

        const container = $("accountCards");
        const select = $("accountSelect");

        container.replaceChildren();
        select.replaceChildren();

        const total = accounts.reduce(
            (sum, account) => sum + Number(account.balance),
            0
        );

        $("totalBalance").textContent =
            formatCurrency(total);

        $("totalAccounts").textContent = accounts.length;

        $("activeAccounts").textContent =
            accounts.filter(account =>
                account.status === "ACTIVE"
            ).length;

        if (accounts.length === 0) {

            selectedAccountId = null;

            container.append(
                createElement(
                    "p",
                    "You have no bank accounts. Open your first account to get started.",
                    "empty-state"
                )
            );

            const option = new Option(
                "No accounts available", ""
            );

            select.append(option);
            select.disabled = true;

            updateActionButtons();
            return;
        }

        select.disabled = false;

        if (!getSelectedAccount()) {
            selectedAccountId = accounts[0].accountId;
        }

        accounts.forEach(account => {

            const card = createElement(
                "button", undefined, "account-card"
            );

            card.type = "button";

            if (account.accountId === selectedAccountId) {
                card.classList.add("selected");
            }

            card.setAttribute(
                "aria-pressed",
                String(account.accountId === selectedAccountId)
            );

            card.append(
                createElement("small", "Account balance"),
                createElement(
                    "h3",
                    formatCurrency(account.balance)
                ),
                createElement(
                    "p",
                    "Account number: " + account.accountNumber
                ),
                createElement(
                    "p",
                    "Account ID: " + account.accountId
                ),
                createElement(
                    "p",
                    account.customerName
                ),
                createElement(
                    "span",
                    account.status,
                    "status-pill " +
                    (account.status === "ACTIVE"
                        ? "status-active"
                        : "status-inactive")
                )
            );

            card.addEventListener("click", () => {
                selectAccount(account.accountId);
            });

            container.append(card);

            select.append(
                new Option(
                    account.accountNumber +
                    " — " + account.status,
                    account.accountId
                )
            );
        });

        select.value = String(selectedAccountId);

        updateActionButtons();
    }

    function updateActionButtons() {

        const account = getSelectedAccount();

        document.querySelectorAll("[data-action]")
            .forEach(button => {
                button.disabled =
                    !account ||
                    account.status !== "ACTIVE";
            });
    }

    async function loadAccounts() {

        accounts = await apiRequest("/api/accounts/me");

        renderAccounts();
    }

    function selectAccount(accountId) {

        selectedAccountId = Number(accountId);
        currentPage = 0;

        renderAccounts();
        loadHistory();
    }

    $("accountSelect").addEventListener("change", event => {
        selectAccount(event.target.value);
    });

    async function loadHistory() {

        const requestId = ++historyRequest;

        const body = $("historyBody");

        body.replaceChildren();

        $("historyEmpty").classList.remove("hidden");

        $("previousPage").disabled = true;
        $("nextPage").disabled = true;

        if (!selectedAccountId) {

            $("historyEmpty").textContent =
                "Select an account to view transactions.";

            $("pageInfo").textContent = "Page 0 of 0";
            return;
        }

        $("historyEmpty").textContent =
            "Loading transactions...";

        const params = new URLSearchParams({
            page: String(currentPage),
            size: "10"
        });

        const filter = $("historyFilter").value;

        if (filter) {
            params.set("type", filter);
        }

        try {

            const data = await apiRequest(
                "/api/transactions/account/" +
                selectedAccountId + "?" + params
            );

            if (requestId !== historyRequest) return;

            totalPages = Number(data.totalPages);

            currentPage = Number(data.page);

            if (data.transactions.length === 0) {

                $("historyEmpty").textContent =
                    "No transactions found.";

            } else {

                $("historyEmpty").classList.add("hidden");

                data.transactions.forEach(transaction => {

                    const row = document.createElement("tr");

                    const description =
                        transaction.description || "";

                    const outgoing =
                        transaction.transactionType === "WITHDRAWAL" ||
                        (
                            transaction.transactionType === "TRANSFER" &&
                            description.startsWith("Transfer to account ")
                        );

                    const incoming =
                        transaction.transactionType === "DEPOSIT" ||
                        (
                            transaction.transactionType === "TRANSFER" &&
                            description.startsWith("Transfer from account ")
                        );

                    const successful =
                        transaction.status === "SUCCESS";

                    const amount =
                        (successful && outgoing ? "−" :
                         successful && incoming ? "+" : "") +
                        formatCurrency(transaction.amount);

                    const date = transaction.createdAt
                        ? new Date(
                            transaction.createdAt
                        ).toLocaleString("en-IN")
                        : "—";

                    row.append(
                        createElement("td", date),
                        createElement(
                            "td", transaction.transactionType
                        ),
                        createElement("td", description),
                        createElement(
                            "td",
                            amount,
                            successful && outgoing ? "negative" :
                            successful && incoming ? "positive" : ""
                        ),
                        createElement("td", transaction.status)
                    );

                    body.append(row);
                });
            }

            $("pageInfo").textContent =
                "Page " +
                (totalPages === 0 ? 0 : currentPage + 1) +
                " of " + totalPages;

            $("previousPage").disabled = currentPage <= 0;

            $("nextPage").disabled =
                currentPage + 1 >= totalPages;

        } catch (error) {

            if (requestId !== historyRequest) return;

            $("historyEmpty").textContent = error.message;
            $("pageInfo").textContent = "Unavailable";
        }
    }

    $("historyFilter").addEventListener("change", () => {
        currentPage = 0;
        loadHistory();
    });

    $("previousPage").addEventListener("click", () => {

        if (currentPage > 0) {
            currentPage--;
            loadHistory();
        }
    });

    $("nextPage").addEventListener("click", () => {

        if (currentPage + 1 < totalPages) {
            currentPage++;
            loadHistory();
        }
    });

    // Account creation

    $("openAccountButton").addEventListener("click", () => {

        $("accountForm").reset();

        hideMessage("accountMessage");

        $("accountModal").showModal();
    });

    $("accountForm").addEventListener("submit", async event => {

        event.preventDefault();

        if (accountBusy) return;

        accountBusy = true;

        hideMessage("accountMessage");

        const accountNumber =
            $("accountNumber").value.trim();

        setLoading(
            "accountForm", true, "Creating..."
        );

        let created = false;

        try {

            const data = await apiRequest(
                "/api/accounts/me",
                {
                    method: "POST",
                    body: { accountNumber }
                }
            );

            created = true;

            selectedAccountId = Number(data.accountId);

            $("accountModal").close();

            showMessage(
                "dashboardMessage",
                "Bank account created successfully.",
                true
            );

            currentPage = 0;

            await loadAccounts();
            await loadHistory();

        } catch (error) {

            showMessage(
                created ? "dashboardMessage" : "accountMessage",
                created
                    ? "Account created, but refresh failed. Reload the dashboard."
                    : error.message
            );

        } finally {

            accountBusy = false;

            setLoading(
                "accountForm", false, "Create account"
            );
        }
    });

    // Banking transactions

    document.querySelectorAll("[data-action]")
        .forEach(button => {

            button.addEventListener("click", () => {

                const account = getSelectedAccount();

                if (!account ||
                    account.status !== "ACTIVE") return;

                if (pendingTransaction) {

                    showMessage(
                        "dashboardMessage",
                        "An earlier transaction has an uncertain result. " +
                        "Reopen its dialog and retry the same request."
                    );

                    $("transactionModal").showModal();
                    return;
                }

                currentAction = button.dataset.action;

                transactionAccountId = account.accountId;

                $("transactionForm").reset();

                hideMessage("transactionMessage");

                const titles = {
                    DEPOSIT: "Deposit funds",
                    WITHDRAWAL: "Withdraw funds",
                    TRANSFER: "Transfer funds"
                };

                $("transactionTitle").textContent =
                    titles[currentAction];

                $("sourceAccount").value =
                    account.accountNumber +
                    " (ID: " + account.accountId + ")";

                const transfer =
                    currentAction === "TRANSFER";

                $("receiverGroup").classList.toggle(
                    "hidden", !transfer
                );

                $("receiverAccount").required = transfer;

                $("transactionModal").showModal();
            });
        });

    $("transactionForm").addEventListener(
        "submit", async event => {

            event.preventDefault();

            if (transactionBusy) return;

            hideMessage("transactionMessage");

            const amountText =
                $("transactionAmount").value;

            const amount = Number(amountText);

            if (!/^\d+(\.\d{1,2})?$/.test(amountText) ||
                !Number.isFinite(amount) ||
                amount <= 0 ||
                amount > 9999999999999.99) {

                showMessage(
                    "transactionMessage",
                    "Enter a valid positive amount with up to two decimal places."
                );

                return;
            }

            let path;
            let body;

            if (currentAction === "TRANSFER") {

                const receiverAccountId =
                    Number($("receiverAccount").value);

                if (!Number.isSafeInteger(receiverAccountId) ||
                    receiverAccountId <= 0 ||
                    receiverAccountId === transactionAccountId) {

                    showMessage(
                        "transactionMessage",
                        "Enter a valid, different receiver account ID."
                    );

                    return;
                }

                path = "/api/transactions/transfer";

                body = {
                    senderAccountId: transactionAccountId,
                    receiverAccountId,
                    amount: amountText
                };

            } else {

                path = currentAction === "DEPOSIT"
                    ? "/api/transactions/deposit"
                    : "/api/transactions/withdraw";

                body = {
                    accountId: transactionAccountId,
                    amount: amountText
                };
            }

            const signature = JSON.stringify({ path, body });

            if (pendingTransaction &&
                pendingTransaction.signature !== signature) {

                showMessage(
                    "transactionMessage",
                    "Retry using the original transaction details. " +
                    "The previous result is uncertain."
                );

                return;
            }

            if (!pendingTransaction) {

                pendingTransaction = {
                    signature,
                    uuid: crypto.randomUUID()
                };
            }

            body.transactionUuid =
                pendingTransaction.uuid;

            transactionBusy = true;

            setLoading(
                "transactionForm",
                true,
                "Processing..."
            );

            let completed = false;

            try {

                await apiRequest(path, {
                    method: "POST",
                    body
                });

                completed = true;

                pendingTransaction = null;

                $("transactionModal").close();

                showMessage(
                    "dashboardMessage",
                    "Transaction completed successfully.",
                    true
                );

                currentPage = 0;

                await loadAccounts();
                await loadHistory();

            } catch (error) {

                if (completed) {

                    showMessage(
                        "dashboardMessage",
                        "Transaction succeeded, but refresh failed. " +
                        "Reload the dashboard to view your balance."
                    );

                } else if (
                    error.errorCode === "DUPLICATE_TRANSACTION" ||
                    error.status === 409 &&
                    /duplicate transaction/i.test(error.message)
                ) {

                    pendingTransaction = null;

                    $("transactionModal").close();

                    showMessage(
                        "dashboardMessage",
                        "This transaction ID has already been processed " +
                        "or reserved. Check your transaction history " +
                        "before submitting another request."
                    );

                    try {
                        await loadAccounts();
                        await loadHistory();
                    } catch {
                        // User can refresh manually.
                    }

                } else if (!error.status || error.status >= 500) {

                    showMessage(
                        "transactionMessage",
                        "Transaction result is uncertain. Retry with " +
                        "the same details to reuse the transaction ID."
                    );

                } else {

                    pendingTransaction = null;

                    showMessage(
                        "transactionMessage",
                        error.message
                    );
                }

            } finally {

                transactionBusy = false;

                setLoading(
                    "transactionForm",
                    false,
                    "Confirm transaction"
                );
            }
        }
    );

    // Dialog controls

    document.querySelectorAll("[data-close]")
        .forEach(button => {

            button.addEventListener("click", () => {

                if (transactionBusy || accountBusy) return;

                $(button.dataset.close).close();
            });
        });

    $("transactionModal").addEventListener(
        "cancel", event => {
            if (transactionBusy) event.preventDefault();
        }
    );

    $("accountModal").addEventListener(
        "cancel", event => {
            if (accountBusy) event.preventDefault();
        }
    );

    // Initial dashboard loading

    try {

        await loadAccounts();
        await loadHistory();

    } catch (error) {

        $("accountCards").replaceChildren(
            createElement(
                "p",
                "Unable to load accounts.",
                "empty-state"
            )
        );

        showMessage(
            "dashboardMessage",
            error.message
        );
    }
});
