import { NextResponse } from "next/server";
import net from "net";
import { getSession } from "../../../../lib/session";
import { logEvent } from "../../../../lib/audit";

const API_URL = "https://api.fda.gov/drug/label.json";

// الافتراضي ربع ثانية لكل محاولة اتصال، وهذا قليل على الانترنت البطيء
net.setDefaultAutoSelectFamilyAttemptTimeout(3000);

// النصوص الراجعة طويلة، فبناخذ اول 600 حرف
const short = (value?: string[]) => (value?.[0] ? value[0].slice(0, 600) : null);

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "doctor") {
    return NextResponse.json({ success: false, error: "يجب تسجيل الدخول كطبيب" }, { status: 401 });
  }

  const name = new URL(request.url).searchParams.get("name")?.trim() || "";
  if (!/^[a-zA-Z][a-zA-Z0-9 -]{1,49}$/.test(name)) {
    return NextResponse.json({ success: false, error: "اكتب اسم الدواء بالإنجليزي" }, { status: 400 });
  }

  try {
    // بنبحث بالاسم العلمي او التجاري
    const params = new URLSearchParams({
      search: `openfda.generic_name:"${name}" openfda.brand_name:"${name}"`,
      limit: "1",
    });
    const res = await fetch(`${API_URL}?${params}`, { signal: AbortSignal.timeout(8000) });

    if (res.status === 404) {
      return NextResponse.json({ success: false, error: "لم يتم العثور على الدواء" }, { status: 404 });
    }
    if (!res.ok) throw new Error(`openFDA status ${res.status}`);

    const drug = (await res.json()).results[0];
    await logEvent(session.id, "DRUG_SEARCH", `بحث عن دواء: ${name}`);

    return NextResponse.json({
      success: true,
      data: {
        genericName: drug.openfda?.generic_name?.[0] || name,
        brandName: drug.openfda?.brand_name?.[0] || null,
        usage: short(drug.indications_and_usage) || short(drug.purpose),
        warnings: short(drug.boxed_warning) || short(drug.warnings) || short(drug.warnings_and_cautions),
      },
    });
  } catch (error) {
    console.error("OPENFDA ERROR:", error);
    return NextResponse.json({ success: false, error: "تعذر الاتصال بخدمة الأدوية، حاول لاحقاً" }, { status: 502 });
  }
}