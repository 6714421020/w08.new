-- ข้อมูลตัวอย่างสำหรับทดลองหน้าจอ W08
-- ให้ Import projectdb_fixed.sql ก่อน แล้วจึง Import ไฟล์นี้
-- ใช้รหัสที่มีอยู่ใน projectdb_fixed.sql: lecturer 1,2 / title 1 / program 1
-- tools 8,16 / project_type 1 / project_status 8

INSERT INTO student
  (std_id, std_sid, std_fname, std_lname, std_ttl_id, std_prg_id)
VALUES
  (67001, '6700123456', 'สมชาย', 'ใจดี', 1, 1)
ON DUPLICATE KEY UPDATE
  std_sid = VALUES(std_sid),
  std_fname = VALUES(std_fname),
  std_lname = VALUES(std_lname),
  std_ttl_id = VALUES(std_ttl_id),
  std_prg_id = VALUES(std_prg_id);

INSERT INTO project
  (prj_id, prj_name_th, prj_name_en, prj_stt_id, prj_ppt_id, prj_lct_id)
VALUES
  (1, 'ระบบจัดการโครงงานนักศึกษา', 'Student Project Management System', 8, 1, 1)
ON DUPLICATE KEY UPDATE
  prj_name_th = VALUES(prj_name_th),
  prj_name_en = VALUES(prj_name_en),
  prj_stt_id = VALUES(prj_stt_id),
  prj_ppt_id = VALUES(prj_ppt_id),
  prj_lct_id = VALUES(prj_lct_id);

DELETE FROM project_student WHERE pjs_prj_id = 1;
INSERT INTO project_student (pjs_prj_id, pjs_std_id) VALUES (1, 67001);

DELETE FROM project_lecturer WHERE pjl_prj_id = 1;
INSERT INTO project_lecturer (pjl_prj_id, pjl_lct_id) VALUES (1, 2);

DELETE FROM project_tools WHERE pjt_prj_id = 1;
INSERT INTO project_tools (pjt_prj_id, pjt_tls_id) VALUES (1, 8), (1, 16);
