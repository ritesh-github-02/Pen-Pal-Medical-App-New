/**
 * Unified clinical data formatting engine for PEN-PAL assessment results.
 * Used identically across:
 * 1. Slide18SummaryScreen (In-flow parent summary)
 * 2. Assessment Report Page (/intervention/report)
 * 3. Assessment PDF Generator (generateAssessmentPDF)
 */

export interface SummaryTableRow {
  stepId: string;
  label: string;
  value: string;
}

export interface FormattedAssessmentData {
  medicationName: string;
  symptoms: string;
  symptomsArray: string[];
  age: string;
  onset: string;
  medicalCare: string;
  medicalCareLocation?: string;
  resolution: string;
  resolutionMedicines?: string[];
  resolutionRoute?: string;
  repeatUse: string;
  repeatUseDetail?: string;
  summaryTableRows: SummaryTableRow[];
}

const NOT_ANSWERED = (isSpanish: boolean) =>
  isSpanish ? "Sin respuesta" : "Not answered";

function normalizeId(val: unknown): string {
  return String(val ?? "").trim().toLowerCase();
}

function isEmptyAnswer(val: unknown): boolean {
  if (val === undefined || val === null) return true;
  const s = String(val).trim().toLowerCase();
  return s === "" || s === "none_selected" || s === "undefined" || s === "null";
}

function formatSymptomLabel(raw: string, isSpanish: boolean): string {
  const s = normalizeId(raw);
  if (s === "rash" || s === "erupción cutánea" || s === "sarpullido") {
    return isSpanish ? "Sarpullido" : "Rash";
  }
  if (s === "swelling" || s === "hinchazón" || s === "inflamación") {
    return isSpanish ? "Inflamación" : "Swelling";
  }
  if (s === "fainting_or_dizziness" || s === "fainting or dizziness" || s === "desmayos o mareos") {
    return isSpanish ? "Desmayos o mareos" : "Fainting or dizziness";
  }
  if (s === "itchiness" || s === "picazón") {
    return isSpanish ? "Picazón" : "Itchiness";
  }
  if (s === "throat_tightness" || s === "throat tightness" || s === "opresión en la garganta") {
    return isSpanish ? "Opresión en la garganta" : "Throat tightness";
  }
  if (
    s === "shortness_of_breath" ||
    s === "shortness of breath" ||
    s.includes("shortness of breath") ||
    s === "trouble breathing" ||
    s === "dificultad para respirar"
  ) {
    return isSpanish ? "Dificultad para respirar" : "Shortness of breath";
  }
  if (s === "fever" || s.startsWith("fiebre")) {
    return isSpanish ? "Fiebre" : "Fever";
  }
  if (s === "belly_pain" || s === "belly pain" || s === "dolor abdominal") {
    return isSpanish ? "Dolor abdominal" : "Belly pain";
  }
  if (s === "diarrhea" || s === "diarrea") {
    return isSpanish ? "Diarrea" : "Diarrhea";
  }
  if (s === "joint_pain" || s === "joint pain" || s === "dolor articular") {
    return isSpanish ? "Dolor articular" : "Joint pain";
  }
  if (
    s === "vomiting" ||
    s === "vomiting/diarrhea" ||
    s === "wanted to throw up or threw up" ||
    s === "ganas de vomitar o vomitó" ||
    s === "vómitos/diarrea"
  ) {
    return isSpanish ? "Ganas de vomitar o vomitó" : "Vomiting";
  }
  if (s === "muscle_aches" || s === "muscle aches" || s === "dolores musculares") {
    return isSpanish ? "Dolores musculares" : "Muscle aches";
  }
  if (s === "hives" || s === "urticaria" || s === "ronchas") {
    return isSpanish ? "Ronchas" : "Hives";
  }
  if (s === "other" || s === "otro") {
    return isSpanish ? "Otro" : "Other";
  }
  if (s === "unsure" || s.includes("unsure") || s.includes("no estoy seguro")) {
    return isSpanish ? "No estoy seguro/ No lo sé" : "Unsure/I don't know";
  }
  return raw;
}

function formatRashDetail(raw: string, isSpanish: boolean): string {
  const s = normalizeId(raw);
  if (s === "hives" || s === "ronchas" || s === "urticaria") {
    return isSpanish ? "Ronchas" : "Hives";
  }
  if (s === "blisters" || s === "ampollas") {
    return isSpanish ? "Ampollas" : "Blisters";
  }
  if (
    s === "red_fine_or_bumpy_rash" ||
    s === "red, fine or bumpy rash" ||
    s === "sarpullido rojo" ||
    s.includes("rojo, fino")
  ) {
    return isSpanish ? "Sarpullido rojo" : "Red, fine or bumpy rash";
  }
  if (s === "flushing" || s === "enrojecimiento") {
    return isSpanish ? "Enrojecimiento" : "Flushing";
  }
  if (s === "pus_filled_pimples" || s === "pus-filled pimples" || s === "granos con pus") {
    return isSpanish ? "Granos con pus" : "Pus-filled pimples";
  }
  if (s === "unsure" || s.includes("unsure") || s.includes("no estoy seguro")) {
    return isSpanish ? "No estoy seguro" : "Unsure";
  }
  if (s.startsWith("other:")) {
    const rest = raw.slice(raw.indexOf(":") + 1).trim();
    return isSpanish ? `Otro: ${rest}` : `Other: ${rest}`;
  }
  return raw;
}

function formatSwellingDetail(raw: string, isSpanish: boolean): string {
  const s = normalizeId(raw);
  if (s === "face_swelling" || s === "face swelling" || s.includes("face") || s.includes("cara")) {
    return isSpanish ? "Inflamación de la cara" : "Face swelling";
  }
  if (s === "throat_swelling" || s === "throat swelling" || s.includes("throat") || s.includes("garganta")) {
    return isSpanish ? "Inflamación de la garganta" : "Throat swelling";
  }
  if (s === "lip_swelling" || s === "lip swelling" || s.includes("lip") || s.includes("labios")) {
    return isSpanish ? "Inflamación de los labios" : "Lip swelling";
  }
  if (s === "tongue_swelling" || s === "tongue swelling" || s.includes("tongue") || s.includes("lengua")) {
    return isSpanish ? "Inflamación de la lengua" : "Tongue swelling";
  }
  if (s.includes("hands") || s.includes("feet") || s.includes("manos")) {
    return isSpanish ? "Manos o pies" : "Hands or feet";
  }
  if (s === "unsure" || s.includes("unsure") || s.includes("no estoy seguro")) {
    return isSpanish ? "No estoy seguro/No lo sé" : "Unsure/I don't know";
  }
  if (s.startsWith("other:")) {
    const rest = raw.slice(raw.indexOf(":") + 1).trim();
    return isSpanish ? `Otro: ${rest}` : `Other: ${rest}`;
  }
  return raw;
}

function formatMedicineDisplay(raw: string, isSpanish: boolean): string {
  const s = normalizeId(raw);
  if (!s || s === "penicillin" || s === "penicilina") return isSpanish ? "penicilina" : "penicillin";
  if (s === "pink_medicine" || s === "pink medicine" || s.includes("medicina rosa")) {
    return isSpanish ? "Medicina rosa" : "Pink medicine";
  }
  if (s === "amoxicillin" || s === "amoxicilina") {
    return isSpanish ? "Amoxicilina" : "Amoxicillin";
  }
  if (s === "amoxicillin_clavulanate" || s === "amoxicillin clavulanate" || s.includes("clavulanato")) {
    return isSpanish ? "Amoxicilina Clavulanato" : "Amoxicillin Clavulanate";
  }
  if (s === "augmentin") return "Augmentin";
  return raw;
}

function formatCareLocation(raw: string, isSpanish: boolean): string {
  const s = normalizeId(raw);
  if (s === "emergency_room" || s.includes("emergency") || s.includes("emergencias")) {
    return isSpanish ? "Sala de emergencias (ER)" : "Emergency room (ER)";
  }
  if (s === "urgent_care" || s.includes("urgent") || s.includes("urgencias") || s.includes("urgencia")) {
    return isSpanish ? "Centro de urgencias" : "Urgent care";
  }
  if (
    s === "primary_care_doctor" ||
    s.includes("primary care") ||
    s.includes("consultorio") ||
    s.includes("atención primaria")
  ) {
    return isSpanish ? "Médico de atención primaria" : "Primary care doctor";
  }
  if (s === "hospital") return "Hospital";
  if (s === "phone_call" || s.includes("phone") || s.includes("llamada")) {
    return isSpanish ? "Llamada con el médico" : "Phone call with doctor";
  }
  if (s === "unsure" || s.includes("unsure") || s.includes("no estoy seguro")) {
    return isSpanish ? "No estoy seguro" : "Unsure/I don't know";
  }
  return raw;
}

function formatResolutionMed(raw: string, isSpanish: boolean): string {
  const s = normalizeId(raw);
  if (
    s === "allergy_medicine" ||
    s.includes("allergy") ||
    s.includes("antihistamine") ||
    s.includes("benadryl") ||
    s.includes("alergia")
  ) {
    return isSpanish ? "Medicina para la alergia" : "Allergy medicine";
  }
  if (s === "steroid_medicine" || s.includes("steroid") || s.includes("prednis") || s.includes("esteroidea")) {
    return isSpanish ? "Medicina esteroidea" : "Steroid medicine";
  }
  if (s === "epinephrine" || s.includes("epi")) {
    return isSpanish ? "Epinefrina" : "Epinephrine";
  }
  if (s === "unsure" || s.includes("unsure") || s.includes("no estoy seguro")) {
    return isSpanish ? "No estoy seguro" : "Unsure";
  }
  return raw.split(" (")[0];
}

function formatResolutionRoute(raw: string, isSpanish: boolean): string {
  const s = normalizeId(raw);
  if (s === "mouth" || s.includes("mouth") || s.includes("boca") || s.includes("liquid") || s.includes("pill")) {
    return isSpanish ? "Por la boca" : "Mouth";
  }
  if (s === "iv" || s.includes("iv") || s.includes("intravenosa") || s.includes("vein")) {
    return isSpanish ? "Vía intravenosa (IV)" : "IV";
  }
  if (s === "shot" || s.includes("shot") || s.includes("injection") || s.includes("inyección")) {
    return isSpanish ? "Inyección" : "Shot";
  }
  if (s === "unsure" || s.includes("unsure") || s.includes("no estoy seguro")) {
    return isSpanish ? "No estoy seguro" : "Unsure";
  }
  return raw;
}

export function formatAssessmentData(
  answers: Record<string, any> = {},
  isSpanish: boolean = false
): FormattedAssessmentData {
  // 1. Medication Name
  const rawMedication =
    answers?.medicationName ||
    answers?.screen2_naming ||
    answers?.slide2_naming ||
    answers?.q2_allergy;
  const medicationName = formatMedicineDisplay(rawMedication || "", isSpanish);

  // 2. Symptoms, Rash Details, Swelling Details, and Other
  let rawSymptoms = answers?.symptoms || answers?.screen6_1_symptoms || answers?.q3_symptoms || [];
  if (typeof rawSymptoms === "string") {
    try {
      if (rawSymptoms.startsWith("[")) rawSymptoms = JSON.parse(rawSymptoms);
      else rawSymptoms = [rawSymptoms];
    } catch {
      rawSymptoms = [rawSymptoms];
    }
  }
  const symptomsArray: string[] = Array.isArray(rawSymptoms)
    ? rawSymptoms.filter((x) => !isEmptyAnswer(x))
    : isEmptyAnswer(rawSymptoms)
    ? []
    : [String(rawSymptoms)];

  let rawRash = answers?.rashDetails || answers?.screen6_1_rash_types || answers?.rashTypes || [];
  if (typeof rawRash === "string") {
    try {
      if (rawRash.startsWith("[")) rawRash = JSON.parse(rawRash);
      else rawRash = [rawRash];
    } catch {
      rawRash = [rawRash];
    }
  }
  const rashArray: string[] = Array.isArray(rawRash)
    ? rawRash.filter((x) => !isEmptyAnswer(x))
    : [];

  let rawSwelling = answers?.swellingDetails || answers?.screen6_1_swelling_types || answers?.swellingTypes || [];
  if (typeof rawSwelling === "string") {
    try {
      if (rawSwelling.startsWith("[")) rawSwelling = JSON.parse(rawSwelling);
      else rawSwelling = [rawSwelling];
    } catch {
      rawSwelling = [rawSwelling];
    }
  }
  const swellingArray: string[] = Array.isArray(rawSwelling)
    ? rawSwelling.filter((x) => !isEmptyAnswer(x))
    : [];

  const otherSymptomText =
    typeof answers?.symptomsOther === "string" ? answers.symptomsOther.trim() : "";

  let symptomsFormatted = NOT_ANSWERED(isSpanish);
  if (symptomsArray.length > 0 || otherSymptomText) {
    const formattedItems = symptomsArray
      .filter((s) => !(normalizeId(s) === "other" && otherSymptomText))
      .map((s) => {
        const norm = normalizeId(s);
        if (norm === "rash" || norm === "erupción cutánea" || norm === "sarpullido") {
          const base = formatSymptomLabel(s, isSpanish);
          if (rashArray.length > 0) {
            const detailStr = rashArray.map((d) => formatRashDetail(d, isSpanish)).join(", ");
            return `${base} (${detailStr})`;
          }
          return base;
        }
        if (norm === "swelling" || norm === "hinchazón" || norm === "inflamación") {
          const base = formatSymptomLabel(s, isSpanish);
          if (swellingArray.length > 0) {
            const detailStr = swellingArray.map((d) => formatSwellingDetail(d, isSpanish)).join(", ");
            return `${base} (${detailStr})`;
          }
          return base;
        }
        return formatSymptomLabel(s, isSpanish);
      });

    if (otherSymptomText) {
      formattedItems.push(isSpanish ? `Otro: ${otherSymptomText}` : `Other: ${otherSymptomText}`);
    }
    if (formattedItems.length > 0) {
      symptomsFormatted = formattedItems.join(", ");
    }
  }

  // 3. Age at Reaction
  const rawAge = answers?.ageCohort || answers?.ageAtReaction || answers?.screen6_2_timing;
  const formatAgeValue = (val: any): string => {
    if (isEmptyAnswer(val)) return NOT_ANSWERED(isSpanish);
    const valStr = String(val).trim();
    const s = valStr.toLowerCase();
    if (!isNaN(Number(valStr))) return isSpanish ? `${valStr} años` : `${valStr}-years old`;
    if (s === "baby" || s.includes("baby") || s.includes("bebé")) {
      return isSpanish ? "Bebé (0-12 meses)" : "Baby (0-12 months)";
    }
    if (s === "toddler" || s.includes("toddler") || s.includes("niño pequeño")) {
      return isSpanish ? "Niño pequeño (1-3 años)" : "Toddler (1-3 years)";
    }
    if (s === "school_aged" || s.includes("school") || s.includes("edad escolar")) {
      return isSpanish ? "Edad escolar (4-12 años)" : "School-aged (4-12 years)";
    }
    if (s === "teen" || s.includes("teen") || s.includes("adolescente")) {
      return isSpanish ? "Adolescente (13-17 años)" : "Teen (13-17 years)";
    }
    if (s === "adult" || s.includes("adult") || s.includes("adulto")) {
      return isSpanish ? "Adulto (18+)" : "Adult (18+)";
    }
    return valStr;
  };
  const ageFormatted = formatAgeValue(rawAge);

  // 4. Time to Onset
  const rawOnset = answers?.onset || answers?.screen6_3_onset;
  const formatOnsetValue = (val: any): string => {
    if (isEmptyAnswer(val)) return NOT_ANSWERED(isSpanish);
    const valStr = String(val).trim();
    const s = valStr.toLowerCase();
    if (s === "less_than_1_hour" || s.includes("less") || s === "<1 hour" || s === "< 1 hour" || s === "<1 hora") {
      return isSpanish ? "<1 hora" : "<1 hour";
    }
    if (s === "1_to_24_hours" || s.includes("1-24") || s.includes("1 to 24")) {
      return isSpanish ? "1-24 horas" : "1-24 hours";
    }
    if (s === "more_than_24_hours" || s.includes("24+") || s.includes("more than 24")) {
      return isSpanish ? "24+ horas" : "24+ hours";
    }
    if (s === "unsure" || s.includes("unsure") || s.includes("know") || s.includes("no estoy seguro")) {
      return isSpanish ? "No estoy seguro" : "Unsure/I don't know";
    }
    return valStr;
  };
  const onsetFormatted = formatOnsetValue(rawOnset);

  // 5. Medical Care Received & Location
  const rawMedicalCare = answers?.medicalCareReceived || answers?.screen6_4_resolution || answers?.medicalCare;
  const rawLocation = answers?.medicalCareLocation || answers?.screen6_4_location || answers?.locationSelected;
  let medicalCareFormatted = NOT_ANSWERED(isSpanish);
  if (!isEmptyAnswer(rawMedicalCare)) {
    const careNorm = normalizeId(rawMedicalCare);
    if (careNorm === "yes" || careNorm === "sí" || careNorm === "si") {
      if (!isEmptyAnswer(rawLocation)) {
        const locDisplay = formatCareLocation(String(rawLocation), isSpanish);
        medicalCareFormatted = isSpanish ? `Sí (${locDisplay})` : `Yes (${locDisplay})`;
      } else {
        medicalCareFormatted = isSpanish ? "Sí" : "Yes";
      }
    } else if (careNorm === "no") {
      medicalCareFormatted = "No";
    } else if (careNorm === "unsure" || careNorm.includes("unsure") || careNorm.includes("know") || careNorm.includes("no estoy seguro")) {
      medicalCareFormatted = isSpanish ? "No estoy seguro" : "Unsure/I don't know";
    } else {
      medicalCareFormatted = String(rawMedicalCare);
    }
  }

  // 6. Symptom Resolution, Medicines, & Administration Route
  const resVal = answers?.resolution || answers?.screen6_4b_resolution_type;
  let resolutionFormatted = NOT_ANSWERED(isSpanish);
  if (!isEmptyAnswer(resVal)) {
    const resNorm = normalizeId(resVal);
    if (
      resNorm === "with_medication" ||
      resNorm === "with medication" ||
      resNorm === "con medicamentos" ||
      resNorm === "con medicación"
    ) {
      let meds = answers?.resolutionMedicines || (answers?.screen6_4b_medicine ? [answers.screen6_4b_medicine] : []);
      if (typeof meds === "string") {
        try {
          meds = meds.startsWith("[") ? JSON.parse(meds) : [meds];
        } catch {
          meds = [meds];
        }
      }
      const medsList: string[] = Array.isArray(meds)
        ? meds.filter((x) => !isEmptyAnswer(x)).map((m) => formatResolutionMed(String(m), isSpanish))
        : [];
      const medStr = medsList.join(", ");

      const route = answers?.resolutionRoute || answers?.screen6_4b_route || answers?.routeSelected;
      const routeDisplay = !isEmptyAnswer(route) ? formatResolutionRoute(String(route), isSpanish) : "";

      if (medStr && routeDisplay) {
        resolutionFormatted = isSpanish
          ? `Con medicación (${medStr}, ${routeDisplay})`
          : `With medication (${medStr}, ${routeDisplay})`;
      } else if (medStr) {
        resolutionFormatted = isSpanish ? `Con medicación (${medStr})` : `With medication (${medStr})`;
      } else if (routeDisplay) {
        resolutionFormatted = isSpanish ? `Con medicación (${routeDisplay})` : `With medication (${routeDisplay})`;
      } else {
        resolutionFormatted = isSpanish ? "Con medicación" : "With medication";
      }
    } else if (resNorm === "on_its_own" || resNorm === "on its own" || resNorm === "por sí sola") {
      resolutionFormatted = isSpanish ? "Por sí sola" : "On its own";
    } else if (
      resNorm === "unsure" ||
      resNorm.includes("unsure") ||
      resNorm.includes("know") ||
      resNorm.includes("no estoy seguro")
    ) {
      resolutionFormatted = isSpanish ? "No estoy seguro/ No lo sé" : "Unsure/I don't know";
    } else {
      resolutionFormatted = String(resVal);
    }
  }

  // 7. Repeat Penicillin Exposure & Reaction Outcome
  const repeatVal = answers?.repeatPenicillin || answers?.screen6_5_yetagain || answers?.repeatUse;
  const detailVal = answers?.repeatPenicillinDetail || answers?.screen6_5_reaction_detail || answers?.reactionDetailSelected;
  let repeatUseFormatted = NOT_ANSWERED(isSpanish);

  if (!isEmptyAnswer(repeatVal)) {
    const repNorm = normalizeId(repeatVal);
    if (repNorm === "no") {
      repeatUseFormatted = isSpanish
        ? "No, el niño no ha recibido penicilina desde la reacción"
        : "No, child has not received penicillin since the reaction";
    } else if (
      repNorm === "unsure" ||
      repNorm.includes("unsure") ||
      repNorm.includes("know") ||
      repNorm.includes("no estoy seguro")
    ) {
      repeatUseFormatted = isSpanish
        ? "No estoy seguro si el niño ha recibido penicilina desde la reacción"
        : "Unsure if child has received penicillin since the reaction";
    } else if (repNorm === "yes" || repNorm === "sí" || repNorm === "si") {
      const detNorm = normalizeId(detailVal);
      if (
        detNorm === "yes_no_reaction" ||
        detNorm.includes("not have a reaction") ||
        detNorm.includes("no tuvieron reacción")
      ) {
        repeatUseFormatted = isSpanish ? "Sí, y no tuvieron reacción" : "Yes, and they did not have a reaction";
      } else if (
        detNorm === "yes_had_reaction" ||
        detNorm.includes("had a reaction") ||
        detNorm.includes("tuvieron reacción")
      ) {
        repeatUseFormatted = isSpanish ? "Sí, y tuvieron reacción" : "Yes, and they had a reaction";
      } else if (
        detNorm === "unsure" ||
        detNorm.includes("unsure") ||
        detNorm.includes("no estoy seguro")
      ) {
        repeatUseFormatted = isSpanish ? "Sí (No estoy seguro)" : "Yes (Unsure)";
      } else {
        repeatUseFormatted = isSpanish ? "Sí" : "Yes";
      }
    } else {
      repeatUseFormatted = String(repeatVal);
    }
  }

  // Summary Table Rows in chronological questionnaire sequence
  const summaryTableRows: SummaryTableRow[] = [
    {
      stepId: "screen6_1_symptoms",
      label: isSpanish ? "Síntomas de la reacción del niño" : "Symptoms of child's reaction",
      value: symptomsFormatted,
    },
    {
      stepId: "screen6_2_timing",
      label: isSpanish ? "Edad del niño/a en el momento de la reacción" : "Age of child at the time of the reaction",
      value: ageFormatted,
    },
    {
      stepId: "screen6_3_onset",
      label: isSpanish
        ? "Cuánto tiempo después de tomar penicilina se produjo la reacción"
        : "How long reaction happened after taking penicillin",
      value: onsetFormatted,
    },
    {
      stepId: "screen6_4_resolution",
      label: isSpanish ? "Atención médica recibida por la reacción" : "Medical care received for reaction",
      value: medicalCareFormatted,
    },
    {
      stepId: "screen6_4b_resolution_type",
      label: isSpanish ? "Cómo desapareció la reacción" : "How reaction went away",
      value: resolutionFormatted,
    },
    {
      stepId: "screen6_5_yetagain",
      label: isSpanish ? "Volvió a tomar penicilina" : "Repeat use of penicillin",
      value: repeatUseFormatted,
    },
  ];

  return {
    medicationName,
    symptoms: symptomsFormatted,
    symptomsArray,
    age: ageFormatted,
    onset: onsetFormatted,
    medicalCare: medicalCareFormatted,
    medicalCareLocation: rawLocation,
    resolution: resolutionFormatted,
    resolutionMedicines: answers?.resolutionMedicines,
    resolutionRoute: answers?.screen6_4b_route || answers?.resolutionRoute,
    repeatUse: repeatUseFormatted,
    repeatUseDetail: detailVal,
    summaryTableRows,
  };
}
