import type { Patient } from "../types/patient";

const API_BASE = "http://localhost:8090/api/demo";

export async function searchPatients(payload: any): Promise<Patient[]> {
  const response = await fetch(`${API_BASE}/patients/search`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Search failed");
  }

  const result = await response.json();
  console.log("Patient search API result:", result);

  let patients: Patient[] = [];

  if (Array.isArray(result)) {
    patients = result;
  } else if (Array.isArray(result?.data?.records)) {
    patients = result.data.records;
  } else if (Array.isArray(result?.records)) {
    patients = result.records;
  } else if (result && typeof result === "object" && result.mrNo) {
    patients = [result];
  }

  if (patients.length > 0) {
    return patients;
  }

  // Proper DB fallback: use live Command Center workqueue data
  const mrNo = payload?.mrNo || payload?.patientMrNo || payload?.searchText || "";

  if (!mrNo) {
    return [];
  }

  try {
    const commandCenterRes = await fetch(
      `${API_BASE}/command-center/workqueue`
    );

    if (!commandCenterRes.ok) {
      return [];
    }

    const workqueue = await commandCenterRes.json();

    if (!Array.isArray(workqueue)) {
      return [];
    }

    const matchedRows = workqueue.filter(
      (row: any) =>
        String(row.patientMrNo || "")
          .toLowerCase()
          .includes(String(mrNo).toLowerCase()) ||
        String(row.patientName || "")
          .toLowerCase()
          .includes(String(mrNo).toLowerCase())
    );

    const uniquePatientsMap = new Map<string, Patient>();

    matchedRows.forEach((row: any) => {
      if (!row.patientMrNo) return;

      uniquePatientsMap.set(row.patientMrNo, {
        id: row.patientMrNo,
        mrNo: row.patientMrNo,
        name: row.patientName || "Unknown Patient",
        dob: "1985-01-01",
        gender: "F",
        phone: "",
        email: "",
      } as Patient);
    });

    return Array.from(uniquePatientsMap.values());
  } catch (error) {
    console.error("DB fallback patient search failed:", error);
    return [];
  }
}
export async function checkEligibility(payload: any) {
  const res = await fetch(
    "http://localhost:8090/api/demo/eligibility/check",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  if (!res.ok) {
    throw new Error(`Eligibility check failed: ${res.status}`);
  }

  return res.json();
}

export async function createEncounter(payload: any) {
  const res = await fetch(
    "http://localhost:8090/api/demo/encounters",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  if (!res.ok) throw new Error("Encounter failed");

  return res.json();
}
export async function createClaim(encounterId: number, mrNo: string) {
  const res = await fetch("http://localhost:8090/api/demo/claims", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      encounterId,
      patientMrNo: mrNo,
    }),
  });

  return res.json();
}

export async function submitClaim(claimId: number) {
  const res = await fetch(
    `http://localhost:8090/api/demo/claims/${claimId}/submit`,
    { method: "POST" }
  );

  return res.json();
}

export async function simulateClaim(claimId: number) {
  const res = await fetch(
    `http://localhost:8090/api/demo/claims/${claimId}/simulate/happy-path`,
    { method: "POST" }
  );

  return res.json();
}

export async function getTimeline(claimId: number) {
  const res = await fetch(
    `http://localhost:8090/api/demo/claims/${claimId}/timeline`
  );

  return res.json();
}

export async function getClaimBalance(claimId: number) {
  const res = await fetch(
    `http://localhost:8090/api/demo/claims/${claimId}/balance`,
    {
      method: "POST",
    }
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch balance: ${res.status}`);
  }

  return res.json();
}

export async function postClaimPayment(payload: {
  claimId: number;
  paymentType: string;
  amount: number;
}) {
  const res = await fetch("http://localhost:8090/api/demo/claims/payment", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error("Failed to post payment");
  }

  return true;
}

export async function simulateHappyPath(claimId: number) {
  const res = await fetch(
    `http://localhost:8090/api/demo/claims/${claimId}/simulate/happy-path`,
    { method: "POST" }
  );

  if (!res.ok) {
    throw new Error(`Failed to simulate happy path: ${res.status}`);
  }

  return res.json();
}

export async function simulateRejection(claimId: number) {
  const res = await fetch(
    `http://localhost:8090/api/demo/claims/${claimId}/simulate/rejection`,
    { method: "POST" }
  );

  if (!res.ok) {
    throw new Error(`Failed to simulate rejection: ${res.status}`);
  }

  return res.json();
}

export async function simulateDenial(claimId: number) {
  const res = await fetch(
    `http://localhost:8090/api/demo/claims/${claimId}/simulate/denial`,
    { method: "POST" }
  );

  if (!res.ok) {
    throw new Error(`Failed to simulate denial: ${res.status}`);
  }

  return res.json();
}
type UpdateClaimRequest = {
  charges: {
    cptCode: string;
    icdCode: string;
    units: number;
    amount: number;
  }[];
};

export async function updateClaim(claimId: number, payload: UpdateClaimRequest) {
  const res = await fetch(
    `http://localhost:8090/api/demo/claims/${claimId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  if (!res.ok) {
    throw new Error(`Failed to update claim: ${res.status}`);
  }

  return res.json();
}
export async function processClaim(claimId: number) {
  const res = await fetch(
    `http://localhost:8090/api/demo/claims/${claimId}/process`,
    {
      method: "POST",
    }
  );

  if (!res.ok) {
    throw new Error(`Failed to process claim: ${res.status}`);
  }

  return res.json();
}

export async function getCommandCenterWorkqueue() {
  const res = await fetch(
    "http://localhost:8090/api/demo/command-center/workqueue"
  );

  if (!res.ok) {
    throw new Error(`Failed to load command center data`);
  }

  return res.json();
}

export async function getIndiaClaimDemoPacket() {
  const res = await fetch(
    "http://localhost:8090/api/demo/india-claims/demo-packet"
  );

  if (!res.ok) {
    throw new Error("Failed to load India claim demo packet");
  }

  return res.json();
}

export async function validateIndiaClaimDemoPacket() {
  const res = await fetch(
    "http://localhost:8090/api/demo/india-claims/demo-packet/validate",
    {
      method: "POST",
    }
  );

  if (!res.ok) {
    throw new Error("Failed to validate India claim packet");
  }

  return res.json();
}

export async function extractIndiaFinalBill(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(
    "http://localhost:8090/api/demo/india-claims/extract/final-bill",
    {
      method: "POST",
      body: formData,
    }
  );

  if (!res.ok) {
    throw new Error("Failed to extract final bill");
  }

  return res.json();
}

export async function submitIndiaClaimToTokenPortal() {
  const res = await fetch(
    "http://localhost:8090/api/demo/india-claims/portal/submit",
    {
      method: "POST",
    }
  );

  if (!res.ok) {
    throw new Error("Failed to submit claim to token insurance portal");
  }

  return res.json();
}

export async function extractMediAssistJpeg(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(
    "http://localhost:8090/api/demo/india-claims/extract/mediassist-jpeg",
    {
      method: "POST",
      body: formData,
    }
  );

  if (!res.ok) {
    throw new Error("Failed to extract MediAssist JPEG");
  }

  return res.json();
}
export async function sendCorrectionEmail(payload: {
  claimId: string;
  patientName: string;
  payerName: string;

  stakeholderName: string;
  stakeholderRole: string;
  stakeholderEmail: string;
  stakeholderMobile: string;

  actionItems: string[];
}) {
  const response = await fetch(
    "http://localhost:8090/api/demo/india-claims/portal/notifications/send-correction-email",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to send correction email");
  }

  return response.json();
}

export async function sendCorrectionWhatsApp(payload: {
  claimId: string;
  patientName: string;
  payerName: string;

  stakeholderName: string;
  stakeholderRole: string;
  stakeholderEmail: string;
  stakeholderMobile: string;

  actionItems: string[];
}) {
  const response = await fetch(
    "http://localhost:8090/api/demo/india-claims/portal/notifications/send-correction-whatsapp",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to send correction WhatsApp");
  }

  return response.json();
}