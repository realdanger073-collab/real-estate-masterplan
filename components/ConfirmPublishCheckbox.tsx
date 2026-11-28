"use client";

import { useState } from "react";

export function ConfirmPublishCheckbox({ defaultChecked, disabled = false }: { defaultChecked: boolean; disabled?: boolean }) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <input
      name="is_published"
      type="checkbox"
      checked={checked}
      disabled={disabled}
      onChange={(event) => {
        const next = event.target.checked;
        const action = next ? "نشر هذه القطعة للعامة؟" : "إلغاء نشر هذه القطعة من الموقع العام؟";
        if (window.confirm(action)) setChecked(next);
      }}
    />
  );
}
