// Backend xato javoblarini o'zbekcha xabarlar va maydon xatolariga ajratish
const KNOWN_TRANSLATIONS = {
  'No active account found with the given credentials':
    "Login yoki parol noto'g'ri, yoki akkauntingiz hali tasdiqlanmagan.",
  'Given token not valid for any token type':
    'Sessiya muddati tugagan. Qaytadan tizimga kiring.',
  'Authentication credentials were not provided.':
    'Davom etish uchun tizimga kiring.',
  'You do not have permission to perform this action.':
    "Bu amalni bajarish uchun sizda ruxsat yo'q.",
  'Not found.': "Ma'lumot topilmadi.",
  'This field is required.': "Bu maydon to'ldirilishi shart.",
  'This field may not be blank.': "Bu maydon bo'sh bo'lmasligi kerak.",
  'Enter a valid email address.': "To'g'ri email manzil kiriting.",
};

function translateText(text) {
  if (!text) return '';
  const str = String(text).trim();
  if (KNOWN_TRANSLATIONS[str]) return KNOWN_TRANSLATIONS[str];

  if (str.toLowerCase().includes('no active account')) {
    return "Login yoki parol noto'g'ri, yoki email hali tasdiqlanmagan.";
  }
  if (str.toLowerCase().includes('unique') || str.toLowerCase().includes('already exists')) {
    return 'Bu qiymat allaqachon mavjud.';
  }
  return str;
}

export function parseApiError(error) {
  // Tarmoq yoki CORS xatosi
  if (!error?.response) {
    return {
      message: "Server bilan bog'lanib bo'lmadi. Internetni yoki server sozlamalarini tekshiring.",
      fieldErrors: {},
      isUnverifiedLogin: false,
    };
  }

  const { status, data } = error.response;
  const fieldErrors = {};
  let message = '';
  let isUnverifiedLogin = false;

  if (data && typeof data === 'object' && !Array.isArray(data)) {
    if (data.detail) {
      const detailText = Array.isArray(data.detail) ? data.detail[0] : data.detail;
      if (String(detailText).toLowerCase().includes('no active account')) {
        isUnverifiedLogin = true;
      }
      message = translateText(detailText);
    } else if (data.error) {
      message = translateText(Array.isArray(data.error) ? data.error[0] : data.error);
    } else if (data.message) {
      message = translateText(data.message);
    }

    // Maydonlar bo'yicha xatolarni yig'ish ({ username: ["..."], ... })
    Object.entries(data).forEach(([key, val]) => {
      if (['detail', 'error', 'message'].includes(key)) return;
      const firstMsg = Array.isArray(val) ? val[0] : val;
      if (firstMsg) {
        fieldErrors[key] = translateText(firstMsg);
      }
    });

    if (!message && data.non_field_errors) {
      const nfe = Array.isArray(data.non_field_errors)
        ? data.non_field_errors[0]
        : data.non_field_errors;
      message = translateText(nfe);
    }
  } else if (typeof data === 'string' && data.length < 200) {
    message = translateText(data);
  }

  if (!message) {
    if (status === 400) message = "Kiritilgan ma'lumotlarni tekshiring.";
    else if (status === 401) message = 'Sessiya tugagan. Qaytadan kiring.';
    else if (status === 403) message = "Sizda bu bo'limga ruxsat yo'q.";
    else if (status === 404) message = "So'ralgan ma'lumot topilmadi.";
    else if (status >= 500) message = "Serverda xatolik yuz berdi. Keyinroq urinib ko'ring.";
    else message = 'Kutilmagan xatolik yuz berdi.';
  }

  return { message, fieldErrors, isUnverifiedLogin };
}
