import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export default function PracticeBlocks() {
  const { id } = useParams<{ id: string }>(); // ID курса
  const workspaceRef = useRef<any>(null); // Для хранения объекта Blockly
  const navigate = useNavigate();
  const [generatedCode, setGeneratedCode] = useState<string>(''); // Для отображения сгенерированного кода

  useEffect(() => {
    // 1. Создаём XML-инструментарий (набор доступных блоков)
    // Упрощённый инструментарий с базовыми командами дрона
    const toolboxXml = `
      <xml id="toolbox" style="display: none">
        <category name="Движение" colour="230">
          <block type="drone_move_forward"></block>
          <block type="drone_turn_left"></block>
          <block type="drone_turn_right"></block>
          <block type="drone_land"></block>
          <block type="drone_takeoff"></block>
        </category>
        <category name="Логика" colour="210">
          <block type="controls_repeat_ext">
            <value name="TIMES">
              <shadow type="math_number">
                <field name="NUM">10</field>
              </shadow>
            </value>
          </block>
          <block type="controls_if"></block>
        </category>
        <category name="Математика" colour="290">
          <block type="math_number">
            <field name="NUM">1</field>
          </block>
        </category>
      </xml>`;

    // 2. Преобразуем XML-строку в DOM-элемент
    const parser = new DOMParser();
    const toolboxDoc = parser.parseFromString(toolboxXml, 'text/xml');
    const toolboxEl = toolboxDoc.documentElement;

    // 3. Добавляем временный элемент в DOM (Blockly требует этого)
    document.body.appendChild(toolboxEl);

    // 4. Инициализируем Blockly-рабочее пространство
    const workspace = (window as any).Blockly.inject('blocklyDiv', {
      toolbox: toolboxEl,
      zoom: {
        controls: true,
        wheel: true,
        startScale: 1.0,
        maxScale: 3,
        minScale: 0.3,
        scaleSpeed: 1.2,
      },
      trashcan: true,
      grid: {
        spacing: 20,
        length: 3,
        colour: '#ccc',
        snap: true,
      },
    });

    // 5. Сохраняем ссылку на рабочее пространство
    workspaceRef.current = workspace;

    // 6. Функция очистки при размонтировании компонента
    return () => {
      if (workspaceRef.current) {
        workspaceRef.current.dispose(); // Уничтожаем рабочее пространство Blockly
      }
      document.body.removeChild(toolboxEl); // Удаляем временный элемент
    };
  }, []); // Пустой массив зависимостей означает, что эффект выполнится только один раз

  // --- Определяем пользовательские блоки и генераторы ---
  // Это нужно делать ПОСЛЕ загрузки Blockly, но ДО инициализации workspace.
  // В идеале - в отдельном файле и импортировать.
  // Для простоты, определим их внутри useEffect, но до inject.
  // ВНИМАНИЕ: Это хрупкий способ. Лучше вынести в отдельный файл и импортировать.

  useEffect(() => {
    if (!(window as any).Blockly) return;

    const Blockly = (window as any).Blockly;

    // --- Определение блока "Взлететь" ---
    Blockly.Blocks['drone_takeoff'] = {
      init: function() {
        this.appendDummyInput()
            .appendField("Взлететь");
        this.setPreviousStatement(true, null); // Может быть перед другим блоком
        this.setNextStatement(true, null);     // Может быть перед другим блоком
        this.setColour(230); // Цвет
        this.setTooltip("Команда взлёта дрона");
        this.setHelpUrl("");
      }
    };

    // --- Определение генератора для "Взлететь" ---
    (Blockly as any).JavaScript['drone_takeoff'] = function(_block: any) {
      // Возвращаем строку кода, который будет сгенерирован для этого блока
      return 'drone.takeoff();\n'; // Псевдокод/JavaScript
    };

    // --- Определение блока "Приземлиться" ---
    Blockly.Blocks['drone_land'] = {
      init: function() {
        this.appendDummyInput()
            .appendField("Приземлиться");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(230);
        this.setTooltip("Команда посадки дрона");
        this.setHelpUrl("");
      }
    };

    (Blockly as any).JavaScript['drone_land'] = function(_block: any) {
      return 'drone.land();\n';
    };

    // --- Определение блока "Двигаться вперёд" ---
    Blockly.Blocks['drone_move_forward'] = {
      init: function() {
        this.appendValueInput("DISTANCE")
            .setCheck("Number")
            .appendField("Двигаться вперёд на");
        this.appendDummyInput()
            .appendField("метров");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(230);
        this.setTooltip("Двигаться вперёд на заданное расстояние");
        this.setHelpUrl("");
      }
    };

    (Blockly as any).JavaScript['drone_move_forward'] = function(block: any) {
      const distance = Blockly.JavaScript.valueToCode(block, 'DISTANCE', Blockly.JavaScript.ORDER_ATOMIC) || '1';
      return `drone.moveForward(${distance});\n`;
    };

    // --- Определение блока "Повернуть налево" ---
    Blockly.Blocks['drone_turn_left'] = {
      init: function() {
        this.appendValueInput("ANGLE")
            .setCheck("Number")
            .appendField("Повернуть налево на");
        this.appendDummyInput()
            .appendField("градусов");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(230);
        this.setTooltip("Повернуть дрон налево на заданный угол");
        this.setHelpUrl("");
      }
    };

    (Blockly as any).JavaScript['drone_turn_left'] = function(block: any) {
      const angle = Blockly.JavaScript.valueToCode(block, 'ANGLE', Blockly.JavaScript.ORDER_ATOMIC) || '90';
      return `drone.turnLeft(${angle});\n`;
    };

    // --- Определение блока "Повернуть направо" ---
    Blockly.Blocks['drone_turn_right'] = {
      init: function() {
        this.appendValueInput("ANGLE")
            .setCheck("Number")
            .appendField("Повернуть направо на");
        this.appendDummyInput()
            .appendField("градусов");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(230);
        this.setTooltip("Повернуть дрон направо на заданный угол");
        this.setHelpUrl("");
      }
    };

    (Blockly as any).JavaScript['drone_turn_right'] = function(block: any) {
      const angle = Blockly.JavaScript.valueToCode(block, 'ANGLE', Blockly.JavaScript.ORDER_ATOMIC) || '90';
      return `drone.turnRight(${angle});\n`;
    };

  }, []); // Определяем блоки при первом рендере

  const runSimulation = () => {
    if (workspaceRef.current) {
      // Генерируем JavaScript-код из текущего состояния блоков
      const code = (window as any).Blockly.JavaScript.workspaceToCode(workspaceRef.current);
      console.log('Сгенерированный код:', code);
      setGeneratedCode(code); // Сохраняем код в состоянии для отображения

      // --- Здесь будет логика отправки кода бэкенду или симуляции ---
      // fetch('/api/courses/.../blocks/.../run', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ code })
      // })
      // .then(response => response.json())
      // .then(data => console.log('Ответ от бэкенда:', data))
      // .catch(err => console.error('Ошибка при отправке кода:', err));
      // ----------------------------------------------

      alert('Код сгенерирован! Проверь консоль браузера (F12 -> Console) и поле ниже.');
    }
  };

  return (
    <div style={{ padding: '30px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ color: 'var(--primary)' }}>Программирование дрона</h1>
      <p>Создайте программу с помощью блоков и запустите симуляцию.</p>

      <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
        {/* Редактор Blockly */}
        <div style={{ flex: 1, minWidth: '500px' }}>
          <div
            id="blocklyDiv"
            style={{
              height: '500px',
              backgroundColor: '#333',
              borderRadius: '12px',
            }}
          ></div>
        </div>

        {/* Площадка для симуляции или отображения кода */}
        <div style={{ flex: 1, minWidth: '300px' }}>
          <h3 style={{ color: 'var(--primary)' }}>Сгенерированный код</h3>
          <pre
            style={{
              backgroundColor: '#f5f5f5',
              padding: '15px',
              borderRadius: '8px',
              maxHeight: '300px',
              overflowY: 'auto',
              whiteSpace: 'pre-wrap', // Перенос строк
              wordWrap: 'break-word', // Перенос длинных слов
            }}
          >
            {generatedCode || 'Код появится здесь после генерации.'}
          </pre>
          <button
            onClick={runSimulation}
            style={{
              marginTop: '20px',
              padding: '12px 20px',
              background: 'var(--primary)',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
            }}
          >
            Запустить симуляцию
          </button>
        </div>
      </div>

      {/* Кнопка завершения блока программирования */}
      <button
        onClick={() => navigate(`/course/${id}/complete`)} // Пример перехода, можно изменить
        style={{
          marginTop: '30px',
          padding: '12px 24px',
          background: 'var(--success)',
          color: 'var(--background)',
          border: 'none',
          borderRadius: '8px',
        }}
      >
        Завершить программирование
      </button>
    </div>
  );
}