"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

type RelatedStudent = {
  std_id: number;
  std_sid: string;
  std_fname: string;
  std_lname: string;
  program_name: string | null;
};
type RelatedTool = { tls_id: number; tls_name: string | null };
type RelatedLecturer = { lct_id: number; lecturer_name: string };
type Project = {
  prj_id: number;
  prj_name_th: string | null;
  prj_name_en: string | null;
  prj_stt_id: number | null;
  status_name: string | null;
  prj_ppt_id: number | null;
  project_type_name: string | null;
  prj_lct_id: number | null;
  supervisor_name: string | null;
  students: RelatedStudent[];
  tools: RelatedTool[];
  lecturers: RelatedLecturer[];
};
type ApiResponse = { success: boolean; message?: string; count?: number; data?: Project[] };

const demoProjects: Project[] = [
  {
    prj_id: 1,
    prj_name_th: "ระบบจัดการโครงงานนักศึกษา",
    prj_name_en: "Student Project Management System",
    prj_stt_id: 8,
    status_name: "ยังไม่ได้ส่งหัวข้อ",
    prj_ppt_id: 1,
    project_type_name: "ระบบสารสนเทศออนไลน์",
    prj_lct_id: 1,
    supervisor_name: "อาจารย์ นิทัศน์ นิลฉวี",
    students: [
      { std_id: 67001, std_sid: "6700123456", std_fname: "สมชาย", std_lname: "ใจดี", program_name: "วิทยาการคอมพิวเตอร์" }
    ],
    tools: [
      { tls_id: 8, tls_name: "MySQL" },
      { tls_id: 16, tls_name: "HTML 5" }
    ],
    lecturers: [{ lct_id: 2, lecturer_name: "อาจารย์ สาธิต สุวรรณเวช" }]
  }
];

function readOptionalNumber(value: FormDataEntryValue | null): number | null {
  const text = String(value ?? "").trim();
  return text ? Number(text) : null;
}

function readIdList(value: FormDataEntryValue | null): number[] {
  const text = String(value ?? "").trim();
  if (!text) return [];
  return text.split(",").map((item) => Number(item.trim())).filter((item) => Number.isInteger(item) && item > 0);
}

export default function Dashboard({ demoMode = false }: { demoMode?: boolean }) {
  const [projects, setProjects] = useState<Project[]>(demoMode ? demoProjects : []);
  const [loading, setLoading] = useState(!demoMode);
  const [loadError, setLoadError] = useState("");
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(null);
  const [submitting, setSubmitting] = useState("");

  const loadProjects = useCallback(async () => {
    if (demoMode) return;
    setLoading(true);
    setLoadError("");
    try {
      const response = await fetch("/api/projects", { cache: "no-store" });
      const payload = (await response.json()) as ApiResponse;
      if (!response.ok || !payload.success) throw new Error(payload.message || "ไม่สามารถโหลดข้อมูล Project ได้");
      setProjects(payload.data || []);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "เชื่อมต่อ API ไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  }, [demoMode]);

  useEffect(() => {
    if (!demoMode) void loadProjects();
  }, [demoMode, loadProjects]);

  async function sendForm(
    event: FormEvent<HTMLFormElement>,
    formKey: string,
    endpoint: string,
    createPayload: (formData: FormData) => Record<string, unknown>
  ) {
    event.preventDefault();
    const form = event.currentTarget;
    if (demoMode) {
      setFeedback({ kind: "success", message: "นี่คือหน้าตัวอย่าง ผลการบันทึกจริงจะเกิดขึ้นเมื่อเปิดหน้าแรกและเชื่อมต่อ MySQL" });
      return;
    }
    setSubmitting(formKey);
    setFeedback(null);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createPayload(new FormData(form)))
      });
      const result = (await response.json()) as { success: boolean; message?: string; data?: unknown };
      if (!response.ok || !result.success) throw new Error(result.message || "บันทึกข้อมูลไม่สำเร็จ");
      setFeedback({ kind: "success", message: result.message || "บันทึกข้อมูลสำเร็จ" });
      form.reset();
      if (formKey === "project") await loadProjects();
    } catch (error) {
      setFeedback({ kind: "error", message: error instanceof Error ? error.message : "เกิดข้อผิดพลาดในการส่งข้อมูล" });
    } finally {
      setSubmitting("");
    }
  }

  return (
    <main className="dashboard">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">W08</div>
          <div>
            <h1>Project Management API</h1>
            <p>ระบบจัดการข้อมูลโครงงาน · Next.js + MySQL</p>
          </div>
        </div>
        <div className="top-actions">
          {demoMode ? <span className="demo-badge">ตัวอย่างหน้าจอ</span> : <span className="connection"><span className="dot" /> API / MySQL</span>}
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">W08 · DATABASE API</div>
          <h2>ข้อมูลโครงงานในที่เดียว</h2>
          <p>เพิ่มข้อมูล Tools, Student, Lecturer และ Project พร้อมเรียกดูข้อมูลโครงงาน</p>
        </div>
        <div className="hero-stat">
          <strong>{projects.length.toString().padStart(2, "0")}</strong>
          <span>โครงงานที่แสดงในหน้าจอ</span>
        </div>
      </section>

      <div className="section-heading">
        <div><h3>รายการ API</h3><p>จุดเชื่อมต่อที่จัดทำตามโจทย์ W08</p></div>
      </div>
      <section className="endpoint-grid" aria-label="รายการ API">
        <Endpoint method="POST" path="/api/tools" description="เพิ่มข้อมูล Tools" />
        <Endpoint method="POST" path="/api/students" description="เพิ่มข้อมูล Student" />
        <Endpoint method="POST" path="/api/lecturers" description="เพิ่มข้อมูล Lecturer" />
        <Endpoint method="POST" path="/api/projects" description="เพิ่มข้อมูล Project" />
        <Endpoint method="GET" path="/api/projects" description="แสดงข้อมูล Project" />
      </section>

      <div className="section-heading">
        <div><h3>แบบฟอร์มเพิ่มข้อมูล</h3><p>กรอกข้อมูลแล้วกดปุ่มบันทึก ระบบจะส่งข้อมูลไปยัง API</p></div>
      </div>
      <section className="content-grid">
        <section className="panel">
          <PanelHeading code="01" title="เพิ่ม Tools" subtitle="ตาราง tools · รหัสสร้างอัตโนมัติ" />
          <form onSubmit={(event) => sendForm(event, "tools", "/api/tools", (form) => ({ tls_name: form.get("tls_name") }))}>
            <div className="form-grid">
              <Field label="ชื่อเครื่องมือ (tls_name)" name="tls_name" placeholder="เช่น Visual Studio Code" required full />
            </div>
            <FormFooter note="POST /api/tools" busy={submitting === "tools"} />
          </form>
        </section>

        <section className="panel">
          <PanelHeading code="02" title="เพิ่ม Student" subtitle="ตาราง student · ต้องระบุ std_id เอง" />
          <form onSubmit={(event) => sendForm(event, "student", "/api/students", (form) => ({
            std_id: Number(form.get("std_id")), std_sid: form.get("std_sid"), std_fname: form.get("std_fname"), std_lname: form.get("std_lname"),
            std_ttl_id: readOptionalNumber(form.get("std_ttl_id")), std_prg_id: readOptionalNumber(form.get("std_prg_id"))
          }))}>
            <div className="form-grid">
              <Field label="รหัสภายใน (std_id)" name="std_id" placeholder="เช่น 67001" type="number" required />
              <Field label="รหัสนักศึกษา (std_sid)" name="std_sid" placeholder="เช่น 6700123456" required />
              <Field label="ชื่อ (std_fname)" name="std_fname" placeholder="ชื่อ" required />
              <Field label="นามสกุล (std_lname)" name="std_lname" placeholder="นามสกุล" required />
              <Field label="รหัสคำนำหน้า (std_ttl_id)" name="std_ttl_id" placeholder="เช่น 1" type="number" />
              <Field label="รหัสสาขา (std_prg_id)" name="std_prg_id" placeholder="เช่น 1" type="number" />
            </div>
            <FormFooter note="POST /api/students" busy={submitting === "student"} />
          </form>
        </section>

        <section className="panel">
          <PanelHeading code="03" title="เพิ่ม Lecturer" subtitle="ตาราง lecturer · รหัสสร้างอัตโนมัติ" />
          <form onSubmit={(event) => sendForm(event, "lecturer", "/api/lecturers", (form) => ({
            lct_fname: form.get("lct_fname"), lct_lname: form.get("lct_lname"), lct_ttl_id: readOptionalNumber(form.get("lct_ttl_id"))
          }))}>
            <div className="form-grid">
              <Field label="ชื่อ (lct_fname)" name="lct_fname" placeholder="ชื่ออาจารย์" required />
              <Field label="นามสกุล (lct_lname)" name="lct_lname" placeholder="นามสกุลอาจารย์" required />
              <Field label="รหัสคำนำหน้า (lct_ttl_id)" name="lct_ttl_id" placeholder="เช่น 7" type="number" full />
            </div>
            <FormFooter note="POST /api/lecturers" busy={submitting === "lecturer"} />
          </form>
        </section>

        <section className="panel">
          <PanelHeading code="04" title="เพิ่ม Project" subtitle="ตาราง project และตารางความสัมพันธ์" />
          <form onSubmit={(event) => sendForm(event, "project", "/api/projects", (form) => ({
            prj_name_th: form.get("prj_name_th"), prj_name_en: form.get("prj_name_en"),
            prj_stt_id: readOptionalNumber(form.get("prj_stt_id")), prj_ppt_id: readOptionalNumber(form.get("prj_ppt_id")), prj_lct_id: readOptionalNumber(form.get("prj_lct_id")),
            studentIds: readIdList(form.get("studentIds")), lecturerIds: readIdList(form.get("lecturerIds")), toolIds: readIdList(form.get("toolIds"))
          }))}>
            <div className="form-grid">
              <Field label="ชื่อโครงงานภาษาไทย (prj_name_th)" name="prj_name_th" placeholder="ชื่อโครงงานภาษาไทย" required full />
              <Field label="ชื่อโครงงานภาษาอังกฤษ" name="prj_name_en" placeholder="Project name" full />
              <Field label="รหัสสถานะ (prj_stt_id)" name="prj_stt_id" placeholder="1–9" type="number" />
              <Field label="รหัสประเภท (prj_ppt_id)" name="prj_ppt_id" placeholder="1–5" type="number" />
              <Field label="รหัสอาจารย์ที่ปรึกษา" name="prj_lct_id" placeholder="เช่น 1" type="number" />
              <Field label="รหัสนักศึกษา (คั่นด้วย ,)" name="studentIds" placeholder="เช่น 67001,67002" />
              <Field label="รหัสอาจารย์ร่วม (คั่นด้วย ,)" name="lecturerIds" placeholder="เช่น 2,3" />
              <Field label="รหัส Tools (คั่นด้วย ,)" name="toolIds" placeholder="เช่น 8,16" />
            </div>
            <FormFooter note="POST /api/projects" busy={submitting === "project"} />
          </form>
        </section>
      </section>

      {feedback && <div className={`status-line ${feedback.kind}`} role="status">{feedback.message}</div>}

      <section className="panel projects-panel">
        <div className="panel-head">
          <div><h4>ผลลัพธ์การแสดงข้อมูล Project</h4><p>ข้อมูลจาก GET /api/projects พร้อมรายการที่เกี่ยวข้อง</p></div>
          {!demoMode && <button type="button" className="secondary-btn" onClick={() => void loadProjects()} disabled={loading}>↻ รีเฟรชข้อมูล</button>}
        </div>
        {demoMode && <div className="preview-label">ข้อมูลในตารางนี้เป็นข้อมูลตัวอย่างสำหรับแสดงหน้าตาผลลัพธ์ ไม่ใช่ข้อมูลที่ดึงจากฐานข้อมูลของคุณ</div>}
        {loading ? <div className="empty">กำลังโหลดข้อมูล Project...</div> : loadError ? <div className="empty"><strong>ไม่สามารถเชื่อมต่อ API ได้</strong>{loadError}<br />ตรวจสอบว่า MySQL ทำงานอยู่และตั้งค่าไฟล์ .env.local แล้ว</div> : projects.length === 0 ? <div className="empty"><strong>ยังไม่มีข้อมูลโครงงาน</strong>เมื่อเพิ่ม Project สำเร็จ รายการจะแสดงในตารางนี้</div> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>ชื่อโครงงาน</th><th>ประเภท / สถานะ</th><th>อาจารย์ที่ปรึกษา</th><th>นักศึกษา</th><th>เครื่องมือ</th></tr></thead>
              <tbody>
                {projects.map((project) => (
                  <tr key={project.prj_id}>
                    <td>#{project.prj_id}</td>
                    <td><div className="project-name">{project.prj_name_th || "ไม่ระบุชื่อ"}</div><div className="project-en">{project.prj_name_en}</div></td>
                    <td><div><span className="pill">{project.project_type_name || "ไม่ระบุประเภท"}</span></div><div style={{ marginTop: 5 }}><span className="pill status">{project.status_name || "ไม่ระบุสถานะ"}</span></div></td>
                    <td>{project.supervisor_name || "-"}{project.lecturers.length > 0 && <div className="project-en">อาจารย์ร่วม: {project.lecturers.map((item) => item.lecturer_name).join(", ")}</div>}</td>
                    <td><div className="mini-list">{project.students.length ? project.students.map((student) => <span className="mini-tag" key={student.std_id}>{student.std_fname} {student.std_lname}</span>) : "-"}</div></td>
                    <td><div className="mini-list">{project.tools.length ? project.tools.map((tool) => <span className="mini-tag" key={tool.tls_id}>{tool.tls_name}</span>) : "-"}</div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer className="api-footer">
        <span>W08 · ProjectDB API · Next.js / TypeScript / MySQL</span>
        <span><a href="/api/projects" target="_blank" rel="noreferrer">เปิด JSON API ↗</a></span>
      </footer>
    </main>
  );
}

function Endpoint({ method, path, description }: { method: "GET" | "POST"; path: string; description: string }) {
  return <div className="endpoint"><div className="endpoint-top"><span className={`method ${method.toLowerCase()}`}>{method}</span><small>REST API</small></div><code>{path}</code><p>{description}</p></div>;
}

function PanelHeading({ code, title, subtitle }: { code: string; title: string; subtitle: string }) {
  return <div className="panel-head"><div><h4>{title}</h4><p>{subtitle}</p></div><span className="icon-box">{code}</span></div>;
}

function Field({ label, name, placeholder, type = "text", required = false, full = false }: { label: string; name: string; placeholder: string; type?: string; required?: boolean; full?: boolean }) {
  return <div className={`field ${full ? "full" : ""}`}><label htmlFor={name}>{label}{required ? " *" : ""}</label><input id={name} name={name} type={type} placeholder={placeholder} required={required} min={type === "number" ? 1 : undefined} /></div>;
}

function FormFooter({ note, busy }: { note: string; busy: boolean }) {
  return <div className="form-footer"><span className="form-note">{note}</span><button className="primary-btn" type="submit" disabled={busy}>{busy ? "กำลังบันทึก..." : "บันทึกข้อมูล"}</button></div>;
}
