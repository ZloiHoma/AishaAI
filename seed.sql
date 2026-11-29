INSERT INTO users(phone, name, role) VALUES
 ('+79001111111', 'Прораб Иван', 'foreman'),
 ('+79002222222', 'Начальник Пётр', 'manager'),
 ('+79003333333', 'Клиент Анна', 'client')
ON CONFLICT (phone) DO NOTHING;

INSERT INTO projects(name, address, manager_id, client_id, access_code)
SELECT 'Коттедж на Рублёвке', 'Москва, Рублёвка 1',
       (SELECT id FROM users WHERE phone='+79002222222'),
       (SELECT id FROM users WHERE phone='+79003333333'),
       'A1B2-C3D4'
ON CONFLICT (access_code) DO NOTHING;

INSERT INTO project_foremen(project_id, foreman_id)
SELECT p.id, u.id FROM projects p, users u
WHERE p.access_code='A1B2-C3D4' AND u.phone='+79001111111'
ON CONFLICT DO NOTHING;

INSERT INTO stages(project_id, name, planned_progress, actual_progress, status)
SELECT p.id, 'Черновые работы', 100, 0, 'draft'
FROM projects p WHERE p.access_code='A1B2-C3D4';

INSERT INTO stages(project_id, name, planned_progress, actual_progress, status)
SELECT p.id, 'Кровля', 100, 0, 'draft'
FROM projects p WHERE p.access_code='A1B2-C3D4';
docker exec -it construction-ai-db-1 psql -U user -d construction -c "
INSERT INTO stages(project_id, name, planned_progress, actual_progress, status)
SELECT id, 'Земляные работы', 100, 0, 'draft' FROM projects WHERE access_code='A1B2-C3D4';
INSERT INTO stages(project_id, name, planned_progress, actual_progress, status)
SELECT id, 'Фундамент', 100, 0, 'draft' FROM projects WHERE access_code='A1B2-C3D4';
INSERT INTO stages(project_id, name, planned_progress, actual_progress, status)
SELECT id, 'Возведение стен', 100, 0, 'draft' FROM projects WHERE access_code='A1B2-C3D4';
INSERT INTO stages(project_id, name, planned_progress, actual_progress, status)
SELECT id, 'Кровельные работы', 100, 0, 'draft' FROM projects WHERE access_code='A1B2-C3D4';
INSERT INTO stages(project_id, name, planned_progress, actual_progress, status)
SELECT id, 'Окна и двери', 100, 0, 'draft' FROM projects WHERE access_code='A1B2-C3D4';
INSERT INTO stages(project_id, name, planned_progress, actual_progress, status)
SELECT id, 'Черновая отделка', 100, 0, 'draft' FROM projects WHERE access_code='A1B2-C3D4';
INSERT INTO stages(project_id, name, planned_progress, actual_progress, status)
SELECT id, 'Электрика', 100, 0, 'draft' FROM projects WHERE access_code='A1B2-C3D4';
INSERT INTO stages(project_id, name, planned_progress, actual_progress, status)
SELECT id, 'Сантехника', 100, 0, 'draft' FROM projects WHERE access_code='A1B2-C3D4';
INSERT INTO stages(project_id, name, planned_progress, actual_progress, status)
SELECT id, 'Чистовая отделка', 100, 0, 'draft' FROM projects WHERE access_code='A1B2-C3D4';
INSERT INTO stages(project_id, name, planned_progress, actual_progress, status)
SELECT id, 'Благоустройство территории', 100, 0, 'draft' FROM projects WHERE access_code='A1B2-C3D4';
"