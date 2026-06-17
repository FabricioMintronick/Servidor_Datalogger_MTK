async function loadGateways() {
    try {
        const response = await fetch("/api/dashboard/gateways");
        const result = await response.json();

        const select = document.getElementById("gatewaySelect");
        select.innerHTML = "";

        if (!result.ok || result.data.length === 0) {
            const option = document.createElement("option");
            option.value = "A16M6M";
            option.textContent = "A16M6M";
            select.appendChild(option);
            return;
        }

        result.data.forEach(gateway => {
            const option = document.createElement("option");
            option.value = gateway;
            option.textContent = gateway;
            select.appendChild(option);
        });

    } catch (error) {
        console.error("Error cargando gateways:", error);
    }
}

async function loadPgns() {
    try {
        const gateway = document.getElementById("gatewaySelect").value;
        const iface = document.getElementById("ifaceSelect").value;

        const url = `/api/dashboard/pgns?gateway=${encodeURIComponent(gateway)}&iface=${encodeURIComponent(iface)}`;
        const response = await fetch(url);
        const result = await response.json();

        const select = document.getElementById("pgnSelect");
        select.innerHTML = "";

        const allOption = document.createElement("option");
        allOption.value = "ALL";
        allOption.textContent = "Todos";
        select.appendChild(allOption);

        if (!result.ok) return;

        result.data.forEach(pgn => {
            const option = document.createElement("option");
            option.value = pgn;
            option.textContent = pgn;
            select.appendChild(option);
        });

    } catch (error) {
        console.error("Error cargando PGN:", error);
    }
}

async function loadDashboard() {
    const gateway = document.getElementById("gatewaySelect").value;
    const iface = document.getElementById("ifaceSelect").value;
    const pgn = document.getElementById("pgnSelect").value;
    const minutes = document.getElementById("minutesSelect").value;

    await loadHistory(gateway, iface, pgn, minutes);
}

async function loadRealtime(gateway, iface, pgn) {
    try {
        const url = `/api/dashboard/realtime?gateway=${encodeURIComponent(gateway)}&iface=${encodeURIComponent(iface)}&pgn=${encodeURIComponent(pgn)}`;
        const response = await fetch(url);
        const result = await response.json();

        if (!result.ok) {
            console.error(result.error);
            return;
        }

        document.getElementById("realCount").innerText = `Registros: ${result.count}`;
        renderTable("realTable", result.data);

    } catch (error) {
        console.error("Error cargando tiempo real:", error);
    }
}

async function loadHistory(gateway, iface, pgn, minutes) {
    try {
        const url = `/api/dashboard/history?gateway=${encodeURIComponent(gateway)}&iface=${encodeURIComponent(iface)}&pgn=${encodeURIComponent(pgn)}&minutes=${minutes}`;
        const response = await fetch(url);
        const result = await response.json();

        if (!result.ok) {
            console.error(result.error);
            return;
        }

        document.getElementById("historyCount").innerText = `Registros: ${result.count}`;
        renderTable("historyTable", result.data);

    } catch (error) {
        console.error("Error cargando histórico:", error);
    }
}

function splitName(name) {
    const parts = String(name || "").split("_");

    return {
        iface: parts[0] || "",
        pgn: parts[1] || "",
    };
}

function renderTable(tableId, data) {
    const tbody = document.getElementById(tableId);
    tbody.innerHTML = "";

    data.forEach(row => {
        const parsed = splitName(row.name);

        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${row.gateway || ""}</td>
            <td>${row.name || ""}</td>
            <td>${row.IFACE || parsed.iface || ""}</td>
            <td>${row.PGN || parsed.pgn || ""}</td>
            <td>${row.SA || ""}</td>
            <td>${row.DLC || ""}</td>
            <td>${row.LAST_DATA || ""}</td>
            <td>${row.COUNT || ""}</td>
            <td>${formatDate(row.received_at)}</td>
        `;

        tbody.appendChild(tr);
    });
}

function formatDate(value) {
    if (!value) return "";

    const date = new Date(value);

    return date.toLocaleString("es-PE", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
}

document.getElementById("gatewaySelect").addEventListener("change", async () => {
    await loadPgns();
    await loadDashboard();
});

document.getElementById("ifaceSelect").addEventListener("change", async () => {
    await loadPgns();
    await loadDashboard();
});

document.getElementById("pgnSelect").addEventListener("change", loadDashboard);
document.getElementById("minutesSelect").addEventListener("change", loadDashboard);

async function initDashboard() {
    await loadGateways();
    await loadPgns();
    await loadDashboard();
}

initDashboard();

setInterval(() => {
    const gateway = document.getElementById("gatewaySelect").value;
    const iface = document.getElementById("ifaceSelect").value;
    const pgn = document.getElementById("pgnSelect").value;
    const minutes = document.getElementById("minutesSelect").value;

    loadHistory(gateway, iface, pgn, minutes);
}, 30000);


// ======================================
// TIEMPO REAL POR SOCKET.IO
// MQTT /R → API → Socket.IO → Dashboard
// ======================================

const realtimeRowsMap = new Map();

let socket = null;

if (typeof io !== "undefined") {
    socket = io("/dashboard");

    socket.on("connect", () => {
        console.log("Dashboard conectado a Socket.IO:", socket.id);
    });

    socket.on("disconnect", () => {
        console.log("Dashboard desconectado de Socket.IO");
    });

    socket.on("can-realtime", (row) => {
        const gatewaySelected = document.getElementById("gatewaySelect").value;
        const ifaceSelected = document.getElementById("ifaceSelect").value;
        const pgnSelected = document.getElementById("pgnSelect").value;

        const parsed = splitName(row.name);

        if (gatewaySelected && row.gateway !== gatewaySelected) return;
        if (ifaceSelected !== "ALL" && parsed.iface !== ifaceSelected) return;
        if (pgnSelected !== "ALL" && parsed.pgn !== pgnSelected) return;

        realtimeRowsMap.set(row.name, row);

        const rows = Array.from(realtimeRowsMap.values())
            .sort((a, b) => String(a.name).localeCompare(String(b.name)));

        document.getElementById("realCount").innerText = `Registros: ${rows.length}`;
        renderTable("realTable", rows);
    });
} else {
    console.warn("Socket.IO no está disponible. Se mostrará solo histórico.");
}

function downloadHistoryExcel() {
    const gateway = document.getElementById("gatewaySelect").value;
    const iface = document.getElementById("ifaceSelect").value;
    const pgn = document.getElementById("pgnSelect").value;
    const minutes = document.getElementById("minutesSelect").value;

    const url =
        `/api/dashboard/export/history-excel` +
        `?gateway=${encodeURIComponent(gateway)}` +
        `&iface=${encodeURIComponent(iface)}` +
        `&pgn=${encodeURIComponent(pgn)}` +
        `&minutes=${encodeURIComponent(minutes)}`;

    window.location.href = url;
}
