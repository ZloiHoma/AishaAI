import { pool } from "../db.js";
import fetch from "node-fetch";
import FormData from "form-data";
import fs from "fs";
import path from "path";
import os from "os";

const VK_API_VERSION = "5.199";
const VK_API_ENDPOINT = "https://api.vk.com/method/";

async function vkCall(method, params = {}) {
  const token = process.env.VK_COMMUNITY_TOKEN;
  if (!token) throw new Error("VK_COMMUNITY_TOKEN не задан в .env");

  const body = new URLSearchParams({
    ...params,
    access_token: token,
    v: VK_API_VERSION,
  });

  const res = await fetch(`${VK_API_ENDPOINT}${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });
  const data = await res.json();
  if (data.error) throw new Error(`VK ${method}: ${data.error.error_msg}`);
  return data.response;
}

export async function sendVKMessage({ peerId, text, keyboard = null }) {
  if (!peerId || !text) return null;
  try {
    const params = {
      peer_id: String(peerId),
      message: text,
      random_id: String(Math.floor(Math.random() * 2147483647)),
    };
    if (keyboard) params.keyboard = JSON.stringify(keyboard);

    return await vkCall("messages.send", params);
  } catch (e) {
    console.warn("VK sendMessage failed:", e.message);
    return null;
  }
}

function buildClientText(p) {
  const lines = [`🏗 ${p.projectName}`, ` ${p.stageName} — ${p.progress}%`];
  if (p.comment) lines.push(``, `💬 ${p.comment}`);
  return lines.join("\n");
}

function buildManagerText(p) {
  const lines = [
    p.isNew ? " Новый этап" : " Обновление этапа",
    ``,
    ` ${p.projectName}`,
    ` ${p.stageName}`,
    ` Прогресс: ${p.progress}% из ${p.plannedProgress}%`,
    ` Статус: ${p.status === "published" ? "опубликован" : "черновик"}`,
  ];
  if (p.comment) lines.push(``, ` ${p.comment}`);
  return lines.join("\n");
}

export async function notifyStageUpdateVK({
  peerId, audience = "client", projectName, stageName, progress, plannedProgress, status, comment, isNew = false,
}) {
  if (!peerId) return;
  const text = audience === "manager"
    ? buildManagerText({ projectName, stageName, progress, plannedProgress, status, comment, isNew })
    : buildClientText({ projectName, stageName, progress, comment });
  await sendVKMessage({ peerId, text });
}

const kbMainClient = {
  one_time: false,
  buttons: [
    [{ action: { type: "text", label: " Мои этапы" }, color: "primary" }],
    [{ action: { type: "text", label: " Сотрудники" }, color: "secondary" }],
    [{ action: { type: "text", label: " Статистика" }, color: "secondary" }],
  ]
};

const kbMainForeman = {
  one_time: false,
  buttons: [
    [{ action: { type: "text", label: " Мои этапы" }, color: "primary" }],
    [{ action: { type: "text", label: " Помощь" }, color: "secondary" }],
  ]
};

const kbMainManager = {
  one_time: false,
  buttons: [
    [{ action: { type: "text", label: " Статистика" }, color: "primary" }],
    [{ action: { type: "text", label: " Все фото" }, color: "secondary" }],
    [{ action: { type: "text", label: " Комментарии" }, color: "secondary" }],
  ]
};

let lpServer = null;
let lpKey = null;
let lpTs = 0;
let stopped = false;
let running = false;

export async function startVKBot() {
  const groupId = process.env.VK_GROUP_ID;
  if (!groupId || !process.env.VK_COMMUNITY_TOKEN) return;
  if (running) return;

  try {
    const lp = await vkCall("groups.getLongPollServer", { group_id: groupId });
    lpServer = lp.server;
    lpKey = lp.key;
    lpTs = lp.ts;
    running = true;
    console.log("VK bot: LongPoll запущен");
    loop();
  } catch (e) {
    console.warn("VK bot: не удалось запустить:", e.message);
  }
}

async function loop() {
  while (!stopped && running) {
    try {
      const url = `${lpServer}?act=a_check&key=${lpKey}&ts=${lpTs}&wait=25`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.failed) {
        const lp = await vkCall("groups.getLongPollServer", { group_id: process.env.VK_GROUP_ID });
        lpServer = lp.server;
        lpKey = lp.key;
        lpTs = lp.ts;
        continue;
      }

      lpTs = data.ts || lpTs;

      for (const upd of data.updates || []) {
        if (upd.type === "message_new") {
          await handleIncoming(upd.object.message);
        }
      }
    } catch (e) {
      console.warn("VK bot loop error:", e.message);
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
}

export function stopVKBot() {
  stopped = true;
  running = false;
}

async function processVoiceMessage(audioObj) {
  try {
    console.log("=== НАЧАЛО ОБРАБОТКИ ГОЛОСОВОГО (YANDEX) ===");
    const audioUrl = audioObj.link_ogg || audioObj.link_mp3;
    if (!audioUrl) return null;

    const tempFilePath = path.join(os.tmpdir(), `vk_audio_${Date.now()}.ogg`);
    const res = await fetch(audioUrl);
    const buffer = await res.arrayBuffer();
    fs.writeFileSync(tempFilePath, Buffer.from(buffer));
    console.log("Файл скачан, размер:", fs.statSync(tempFilePath).size, "байт");

    const form = new FormData();
    form.append("file", fs.createReadStream(tempFilePath));

    const yandexRes = await fetch(
      `https://stt.api.cloud.yandex.net/speech/v1/stt:recognize?folderId=${process.env.YANDEX_FOLDER_ID}&lang=ru-RU`,
      {
        method: "POST",
        headers: {
          Authorization: `Api-Key ${process.env.YANDEX_API_KEY}`,
          ...form.getHeaders(),
        },
        body: form,
      }
    );

    const yandexData = await yandexRes.json();
    fs.unlinkSync(tempFilePath);

    if (yandexData.error) {
      console.error("Ошибка Yandex:", yandexData.error);
      return null;
    }

    console.log("Успешно распознано:", yandexData.result);
    return yandexData.result;
  } catch (e) {
    console.error("КРИТИЧЕСКАЯ ОШИБКА при обработке ГС (Yandex):", e.message);
    return null;
  }
}

async function handleIncoming(msg) {
  const fromId = msg.from_id;
  let text = (msg.text || "").trim();
  if (!fromId) return;

  // Обработка голосовых (если нужно)
  if (msg.attachments && msg.attachments.length > 0) {
    const audioAttachment = msg.attachments.find((a) => a.type === "audio_message");
    if (audioAttachment) {
      await sendVKMessage({ peerId: fromId, text: " Слушаю голосовое сообщение, распознаю..." });
      const recognizedText = await processVoiceMessage(audioAttachment.audio_message);
      if (recognizedText) {
        text = recognizedText;
        await sendVKMessage({ peerId: fromId, text: `Распознано: "${text}"` });
      } else {
        return sendVKMessage({ peerId: fromId, text: " Не удалось распознать голосовое." });
      }
    }
  }

  const isPhone = /^\+?\d{10,15}$/.test(text.replace(/[\s\-\(\)]/g, ''));
  if (isPhone) {
    let phone = text.replace(/[\s\-\(\)]/g, '');
    if (!phone.startsWith("+")) phone = "+" + phone;

    const { rowCount } = await pool.query(`UPDATE users SET vk_id = $1 WHERE phone = $2`, [fromId, phone]);
    if (rowCount) {
      await sendVKMessage({ peerId: fromId, text: ` Номер ${phone} привязан! Добро пожаловать.` });
      await sendMainMenu(fromId);
    } else {
      await sendVKMessage({ peerId: fromId, text: ` Номер не найден.` });
    }
    return;
  }

  const { rows: users } = await pool.query(
    `SELECT id, name, role, 
      (SELECT p.id FROM projects p WHERE p.client_id = users.id LIMIT 1) AS project_id
     FROM users WHERE vk_id = $1`, 
    [fromId]
  );
  
  if (users.length === 0) {
    await sendVKMessage({ peerId: fromId, text: "Пожалуйста, отправьте свой номер телефона для авторизации." });
    return;
  }

  const user = users[0];

  if (text === "Начать" || text === "Привет" || text === "Меню") {
    await sendMainMenu(fromId);
    return;
  }

  // --- МЕНЮ КЛИЕНТА ---
  if (text === " Мои этапы" && user.role === 'client') return handleClientStages(user, fromId);
  if (text === " Сотрудники" && user.role === 'client') return handleClientStaff(user, fromId);
  if (text === " Статистика" && user.role === 'client') return handleClientStats(user, fromId);

  // --- МЕНЮ ПРОРАБА ---
  if (text === " Мои этапы" && user.role === 'foreman') return handleForemanStages(user, fromId);
  if (text === " Помощь" && user.role === 'foreman') {
    return sendVKMessage({ peerId: fromId, text: "Напишите текст (например: 'Сделал 50 процентов') или отправьте голосовое сообщение, чтобы обновить последний этап.\nЧтобы оставить заметку, напишите: 'заметка нет цемента'." });
  }

  // --- МЕНЮ МЕНЕДЖЕРА ---
  if (text === " Статистика" && user.role === 'manager') return handleManagerStats(user, fromId);
  if (text === " Все фото" && user.role === 'manager') return handleManagerPhotos(user, fromId);
  if (text === " Комментарии" && user.role === 'manager') return handleManagerComments(user, fromId);

  // --- ОТЧЕТ ПРОРАБА (ТЕКСТ ИЛИ РАСПОЗНАННЫЙ ГОЛОС) ---
  if (user.role === 'foreman') {
    await handleForemanReport(user, fromId, text);
  } else {
    await sendVKMessage({ peerId: fromId, text: "Я вас не понял. Выберите пункт из меню." });
  }
}

async function sendMainMenu(peerId) {
  const { rows: users } = await pool.query(`SELECT role FROM users WHERE vk_id = $1`, [peerId]);
  if (!users.length) return;

  if (users[0].role === 'client') {
    await sendVKMessage({ peerId, text: "Главное меню клиента:", keyboard: kbMainClient });
  } else if (users[0].role === 'foreman') {
    await sendVKMessage({ peerId, text: "Главное меню прораба:", keyboard: kbMainForeman });
  } else if (users[0].role === 'manager') {
    await sendVKMessage({ peerId, text: "Главное меню менеджера:", keyboard: kbMainManager });
  }
}

async function handleClientStages(user, peerId) {
  if (!user.project_id) return sendVKMessage({ peerId, text: "У вас нет активного проекта." });
  const { rows: stages } = await pool.query(
    `SELECT name, actual_progress, status FROM stages 
     WHERE project_id = $1 AND status = 'published' ORDER BY updated_at DESC`, 
    [user.project_id]
  );
  if (!stages.length) return sendVKMessage({ peerId, text: "На вашем объекте пока нет опубликованных этапов." });
  let msg = " *Ваши этапы:*\n\n";
  stages.forEach(s => { msg += ` ${s.name}: ${s.actual_progress}%\n`; });
  await sendVKMessage({ peerId, text: msg });
}

async function handleClientStaff(user, peerId) {
  if (!user.project_id) return sendVKMessage({ peerId, text: "У вас нет проекта." });
  const { rows: staff } = await pool.query(
    `SELECT u.name, u.phone, u.role 
     FROM users u JOIN projects p ON (p.manager_id = u.id OR u.id = p.client_id) WHERE p.id = $1
     UNION
     SELECT u.name, u.phone, u.role FROM users u JOIN project_foremen pf ON pf.foreman_id = u.id WHERE pf.project_id = $1`,
    [user.project_id]
  );
  let msg = " *Команда объекта:*\n\n";
  staff.forEach(s => {
    const role = s.role === 'manager' ? 'Менеджер' : s.role === 'foreman' ? 'Прораб' : 'Клиент';
    msg += ` ${s.name || 'Без имени'} (${role})\n📞 ${s.phone}\n\n`;
  });
  await sendVKMessage({ peerId, text: msg });
}

async function handleClientStats(user, peerId) {
  if (!user.project_id) return sendVKMessage({ peerId, text: "У вас нет проекта." });
  const { rows } = await pool.query(
    `SELECT COUNT(id) as total, AVG(actual_progress) as avg_progress 
     FROM stages WHERE project_id = $1 AND status = 'published'`, 
    [user.project_id]
  );
  const stat = rows[0];
  const msg = ` *Статистика объекта:*\n\n Всего этапов: ${stat.total || 0}\n Средний прогресс: ${Math.round(stat.avg_progress || 0)}%`;
  await sendVKMessage({ peerId, text: msg });
}

async function handleForemanStages(user, peerId) {
  const { rows: stages } = await pool.query(
    `SELECT s.name, s.actual_progress, s.status 
     FROM stages s JOIN project_foremen pf ON pf.project_id = s.project_id
     WHERE pf.foreman_id = $1 ORDER BY s.updated_at DESC`, 
    [user.id]
  );
  if (!stages.length) return sendVKMessage({ peerId, text: "У вас нет этапов." });
  let msg = " *Ваши этапы:*\n\n";
  stages.forEach((s, i) => { msg += `${i+1}. ${s.name}: ${s.actual_progress}% (${s.status === 'published' ? 'Опубликовано' : 'Черновик'})\n`; });
  msg += `\nЧтобы обновить последний этап, напишите: "Сделал 50 процентов"`;
  await sendVKMessage({ peerId, text: msg });
}

async function handleManagerStats(user, peerId) {
  const { rows } = await pool.query(
    `SELECT p.name as project, COUNT(s.id) as total, AVG(s.actual_progress) as avg 
     FROM projects p LEFT JOIN stages s ON s.project_id = p.id
     WHERE p.manager_id = $1 GROUP BY p.id`, 
    [user.id]
  );
  if (!rows.length) return sendVKMessage({ peerId, text: "У вас нет проектов." });
  let msg = " *Статистика по объектам:*\n\n";
  rows.forEach(r => { msg += `🏗 ${r.project}\n Этапов: ${r.total}\n Средний прогресс: ${Math.round(r.avg || 0)}%\n\n`; });
  await sendVKMessage({ peerId, text: msg });
}

async function handleManagerPhotos(user, peerId) {
  const { rows: photos } = await pool.query(
    `SELECT sp.photo_url FROM stage_photos sp
     JOIN stages s ON s.id = sp.stage_id
     JOIN projects p ON p.id = s.project_id
     WHERE p.manager_id = $1 ORDER BY sp.created_at DESC LIMIT 5`, 
    [user.id]
  );
  if (!photos.length) return sendVKMessage({ peerId, text: "Фотографий пока нет." });
  await sendVKMessage({ peerId, text: ` *Последние 5 фото с объектов:*` });
  for (const p of photos) {
    await sendVKMessage({ peerId, text: `http://localhost:4000${p.photo_url}` });
  }
}

async function handleManagerComments(user, peerId) {
  const { rows: comments } = await pool.query(
    `SELECT vc.comment, s.name as stage_name, u.name as foreman_name FROM voice_commands vc
     JOIN stages s ON s.id = vc.stage_id
     JOIN projects p ON p.id = s.project_id
     JOIN users u ON u.id = vc.foreman_id
     WHERE p.manager_id = $1 AND vc.comment LIKE '[ЗАМЕТКА]%'
     ORDER BY vc.created_at DESC LIMIT 5`, 
    [user.id]
  );
  if (!comments.length) return sendVKMessage({ peerId, text: "Заметок пока нет." });
  let msg = "💬 *Последние заметки прорабов:*\n\n";
  comments.forEach(c => { 
    const cleanComment = c.comment.replace('[ЗАМЕТКА] ', '');
    msg += ` ${c.stage_name} (${c.foreman_name}):\n«${cleanComment}»\n\n`; 
  });
  await sendVKMessage({ peerId, text: msg });
}

async function handleForemanReport(user, peerId, text) {
  if (text.toLowerCase().startsWith("заметка")) {
    const note = text.slice(7).trim();
    if (!note) return sendVKMessage({ peerId, text: "Напишите текст заметки после слова 'заметка'." });

    const { rows: stages } = await pool.query(
      `SELECT s.id FROM stages s JOIN project_foremen pf ON pf.project_id = s.project_id
       WHERE pf.foreman_id = $1 ORDER BY s.updated_at DESC LIMIT 1`, 
      [user.id]
    );
    if (!stages.length) return sendVKMessage({ peerId, text: "У вас нет активного этапа." });

    await pool.query(
      `INSERT INTO voice_commands(stage_id, foreman_id, transcript, comment) VALUES ($1,$2,$3,$4)`,
      [stages[0].id, user.id, `[ЗАМЕТКА] ${note}`, `[ЗАМЕТКА] ${note}`]
    );
    return sendVKMessage({ peerId, text: " Заметка сохранена и отправлена начальнику." });
  }

  const match = text.match(/\d+/);
  const progress = match ? parseInt(match[0], 10) : 0;
  
  if (progress === 0) {
    return sendVKMessage({ peerId, text: "Не понял, сколько процентов? Напишите с цифрой (например: 40 процентов)." });
  }

  const { rows: stages } = await pool.query(
    `SELECT s.id, s.project_id, s.name FROM stages s
     JOIN project_foremen pf ON pf.project_id = s.project_id
     WHERE pf.foreman_id = $1 ORDER BY s.updated_at DESC LIMIT 1`, 
    [user.id]
  );
  if (!stages.length) return sendVKMessage({ peerId, text: "У вас нет активного этапа. Создайте его на сайте." });

  const stage = stages[0];
  await pool.query(
    `UPDATE stages SET actual_progress = $1, updated_at = NOW(), status = 'published' WHERE id = $2`,
    [progress, stage.id]
  );
  await pool.query(
    `INSERT INTO voice_commands(stage_id, foreman_id, transcript, comment) VALUES ($1,$2,$3,$4)`,
    [stage.id, user.id, text, text]
  );

  await sendVKMessage({ peerId, text: ` Этап "${stage.name}" обновлен на ${progress}%\nВаш текст сохранен в базу.` });

  const { rows: client } = await pool.query(
    `SELECT u.vk_id, p.name as project_name FROM users u JOIN projects p ON p.client_id = u.id WHERE p.id = $1`, 
    [stage.project_id]
  );
  if (client.length > 0 && client[0].vk_id) {
    await sendVKMessage({
      peerId: client[0].vk_id,
      text: ` Обновление на объекте "${client[0].project_name}"!\n ${stage.name}: ${progress}%\n Комментарий: ${text}`
    });
  }
}

export const bot = {
  async send(peerId, text) { return sendVKMessage({ peerId, text }); },
  async sendMessage(peerId, text) { return sendVKMessage({ peerId, text }); },
};