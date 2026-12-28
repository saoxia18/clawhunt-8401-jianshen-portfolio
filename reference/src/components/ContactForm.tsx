import { FormEvent, useEffect, useRef, useState } from "react";

type Values = { name: string; email: string; type: string; message: string };
type Errors = Partial<Record<keyof Values, string>>;
const initialValues: Values = { name: "", email: "", type: "展览合作", message: "" };

function validate(values: Values): Errors {
  const errors: Errors = {};
  if (values.name.trim().length < 2) errors.name = "请填写至少 2 个字符的称呼。";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "请填写有效邮箱，例如 curator@example.org。";
  if (values.message.trim().length < 20) errors.message = "请用至少 20 个字符介绍空间、时间或合作构想。";
  return errors;
}

export function ContactForm() {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "error" | "submitting" | "success">("idle");
  const timerRef = useRef<number>();

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const update = (field: keyof Values, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    if (status !== "submitting") setStatus("idle");
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setStatus("error");
      const form = event.currentTarget;
      window.requestAnimationFrame(() => form.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
      return;
    }
    setStatus("submitting");
    timerRef.current = window.setTimeout(() => setStatus("success"), 650);
  };

  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      <div className="form-row">
        <div className="field">
          <label htmlFor="contact-name">如何称呼你</label>
          <input id="contact-name" name="name" autoComplete="name" value={values.name} onChange={(event) => update("name", event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} placeholder="你的名字 / 机构名称" />
          {errors.name && <p className="field-error" id="name-error">{errors.name}</p>}
        </div>
        <div className="field">
          <label htmlFor="contact-email">联系邮箱</label>
          <input id="contact-email" name="email" type="email" inputMode="email" autoComplete="email" value={values.email} onChange={(event) => update("email", event.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} placeholder="name@example.org" />
          {errors.email && <p className="field-error" id="email-error">{errors.email}</p>}
        </div>
      </div>
      <div className="field">
        <label htmlFor="contact-type">合作类型</label>
        <select id="contact-type" name="type" value={values.type} onChange={(event) => update("type", event.target.value)}>
          <option>展览合作</option><option>空间装置</option><option>生成艺术委托</option><option>讲座与工作坊</option>
        </select>
      </div>
      <div className="field">
        <div className="label-line"><label htmlFor="contact-message">项目构想</label><span>{values.message.trim().length} / 20 字起</span></div>
        <textarea id="contact-message" name="message" rows={5} value={values.message} onChange={(event) => update("message", event.target.value)} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "message-error" : "message-hint"} placeholder="例如：我们计划在明年春天策划一场关于城市感知的展览，空间约 300 平方米……" />
        {errors.message ? <p className="field-error" id="message-error">{errors.message}</p> : <p className="field-hint" id="message-hint">请勿填写真实隐私或机密信息。</p>}
      </div>
      <div className="form-submit">
        <button type="submit" className="primary-button" disabled={status === "submitting"}>
          {status === "submitting" ? "正在校验…" : "校验合作意向"}
          {status !== "submitting" && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6l6 6-6 6" /></svg>}
        </button>
        <p>静态演示：仅在本机验证，不发送网络请求。</p>
      </div>
      <div className={`form-status ${status}`} role="status" aria-live="polite" data-status={status}>
        {status === "error" && "还有内容需要修正，请查看标记的字段。"}
        {status === "submitting" && "正在本地检查内容，请稍候。"}
        {status === "success" && `校验通过，${values.name.trim()}。这份演示合作意向格式完整；未向任何服务器发送，也未真实送达艺术家。`}
      </div>
    </form>
  );
}
