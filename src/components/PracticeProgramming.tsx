// frontend/src/components/PracticeProgramming.tsx
import React, { useEffect, useRef, useState } from 'react';
import { CourseBlock, FlightCommand } from '../types';
import FlightSimulator2D from './FlightSimulator2D'; // Убедись, что этот компонент существует
import '../styles/PracticeProgramming.css'; // Импортируем стили

interface PracticeProgrammingProps {
  blockData: CourseBlock; // Данные блока
  onComplete: () => void; // Функция для вызова при завершении задачи блока
}

const PracticeProgramming: React.FC<PracticeProgrammingProps> = ({ blockData, onComplete }) => {
  const workspaceRef = useRef<any>(null);
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [isSimulationRunning, setIsSimulationRunning] = useState(false);
  const [flightCommands, setFlightCommands] = useState<FlightCommand[]>([]);

  useEffect(() => {
    if (!(window as any).Blockly) {
      console.error('Blockly не найден в window. Проверьте, подключен ли скрипт в index.html.');
      return;
    }

    const Blockly = (window as any).Blockly;

    // --- ОПРЕДЕЛЕНИЕ ПОЛЬЗОВАТЕЛЬСКИХ БЛОКОВ И ГЕНЕРАТОРОВ ---
    // (Код определения блоков остаётся прежним)
    if (!Blockly.Blocks['drone_takeoff']) {
      Blockly.Blocks['drone_takeoff'] = {
        init: function() {
          this.appendDummyInput()
              .appendField("Взлететь");
          this.setPreviousStatement(true, null);
          this.setNextStatement(true, null);
          this.setColour(230);
          this.setTooltip("Команда взлёта дрона");
          this.setHelpUrl("");
        }
      };

      (Blockly as any).JavaScript['drone_takeoff'] = function(_block: any) {
        return 'drone.takeoff();\n';
      };
    }

    if (!Blockly.Blocks['drone_land']) {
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
    }

    if (!Blockly.Blocks['drone_move_forward']) {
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
    }

    if (!Blockly.Blocks['drone_turn_left']) {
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
    }
    // --- Можно добавить больше блоков ---

    // --- Инструментарий (toolbox) ---
    const toolboxXml = `
      <xml id="toolbox" style="display: none">
        <category name="Движение" colour="230">
          <block type="drone_takeoff"></block>
          <block type="drone_land"></block>
          <block type="drone_move_forward">
            <value name="DISTANCE">
              <shadow type="math_number">
                <field name="NUM">1</field>
              </shadow>
            </value>
          </block>
          <block type="drone_turn_left">
            <value name="ANGLE">
              <shadow type="math_number">
                <field name="NUM">90</field>
              </shadow>
            </value>
          </block>
        </category>
        <category name="Логика" colour="290">
          <block type="controls_repeat_ext">
            <value name="TIMES">
              <shadow type="math_number">
                <field name="NUM">10</field>
              </shadow>
            </value>
          </block>
          <block type="controls_if"></block>
        </category>
        <category name="Математика" colour="330">
          <block type="math_number">
            <field name="NUM">1</field>
          </block>
        </category>
      </xml>`;

    const parser = new DOMParser();
    const toolboxDoc = parser.parseFromString(toolboxXml, 'text/xml');
    const toolboxEl = toolboxDoc.documentElement;

    document.body.appendChild(toolboxEl);

    const workspace = Blockly.inject('blocklyDiv', {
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

    workspaceRef.current = workspace;

    return () => {
      if (workspaceRef.current) {
        workspaceRef.current.dispose();
      }
      document.body.removeChild(toolboxEl);
    };
  }, []);

  const runSimulation = () => {
    if (workspaceRef.current) {
      const Blockly = (window as any).Blockly;
      const code = Blockly.JavaScript.workspaceToCode(workspaceRef.current);
      console.log('Сгенерированный код:', code);
      setGeneratedCode(code);

      // --- ИНТЕРПРЕТАЦИЯ КОДА ---
      const commands = interpretCode(code);
      console.log('Интерпретированные команды:', commands);
      setFlightCommands(commands);
      setIsSimulationRunning(true);
      // --- ---
    }
  };

  // --- Функция интерпретации кода ---
  const interpretCode = (code: string): FlightCommand[] => {
    const lines = code.split('\n').filter(line => line.trim() !== '');
    const commands: FlightCommand[] = [];

    for (const line of lines) {
      if (line.includes('drone.takeoff()')) {
        commands.push({ command: 'takeoff', value: 10 });
      } else if (line.includes('drone.land()')) {
        commands.push({ command: 'land' });
      } else if (line.includes('drone.moveForward(')) {
        const match = line.match(/drone\.moveForward\((\d+)\)/);
        commands.push({ command: 'moveForward', value: match ? parseInt(match[1], 10) : 1 });
      } else if (line.includes('drone.turnLeft(')) {
        const match = line.match(/drone\.turnLeft\((\d+)\)/);
        commands.push({ command: 'turnLeft', value: match ? parseInt(match[1], 10) : 90 });
      }
      // Добавь другие команды при необходимости
    }
    return commands;
  };
  // --- ---

  const handleSimulationComplete = () => {
    setIsSimulationRunning(false);
    // После завершения симуляции активируем кнопку "Завершить программирование"
    // onComplete(); // Не вызываем автоматически, пусть пользователь сам нажмёт
  };

  return (
    <div className="practice-programming">
      <h2 style={{ color: 'var(--primary)' }}>Практика: Программирование дрона - {blockData.title}</h2>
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
              whiteSpace: 'pre-wrap',
              wordWrap: 'break-word',
            }}
          >
            {generatedCode || 'Код появится здесь после генерации.'}
          </pre>
          <button
            onClick={runSimulation}
            disabled={isSimulationRunning}
            style={{
              marginTop: '20px',
              padding: '12px 20px',
              background: isSimulationRunning ? '#cccccc' : 'var(--primary)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: isSimulationRunning ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isSimulationRunning ? 'Симуляция...' : 'Запустить симуляцию'}
          </button>

          {/* --- ВНЕДРЕНИЕ FlightSimulator2D --- */}
          {flightCommands.length > 0 && (
            <div style={{ marginTop: '20px' }}>
              <FlightSimulator2D
                commands={flightCommands}
                onComplete={handleSimulationComplete} // Передаём функцию обратного вызова
              />
            </div>
          )}
          {/* --- КОНЕЦ FlightSimulator2D --- */}
        </div>
      </div>

      {/* Кнопка завершения блока программирования */}
      <div style={{ marginTop: '30px' }}>
        <button
          onClick={onComplete}
          disabled={isSimulationRunning}
          style={{
            padding: '12px 24px',
            background: 'var(--success)',
            color: 'var(--background)',
            border: 'none',
            borderRadius: '8px',
            cursor: isSimulationRunning ? 'not-allowed' : 'pointer',
            fontWeight: 'bold',
          }}
        >
          Завершить программирование
        </button>
      </div>
    </div>
  );
};

export default PracticeProgramming;
