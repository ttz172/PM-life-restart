export default class CyberProperty extends ui.view.CyberTheme.CyberPropertyUI {
    constructor() {
        super();

        const types =
        this.#types = core.PropertyTypes;

        this.btnCharmIncrease.on(Laya.Event.CLICK, this, this.onPropertyAllocate, [types.CHR, 1]);
        this.btnCharmReduce.on(Laya.Event.CLICK, this, this.onPropertyAllocate, [types.CHR, -1]);

        this.btnIntelligenceIncrease.on(Laya.Event.CLICK, this, this.onPropertyAllocate, [types.INT, 1]);
        this.btnIntelligenceReduce.on(Laya.Event.CLICK, this, this.onPropertyAllocate, [types.INT, -1]);

        this.btnStrengthIncrease.on(Laya.Event.CLICK, this, this.onPropertyAllocate, [types.STR, 1]);
        this.btnStrengthReduce.on(Laya.Event.CLICK, this, this.onPropertyAllocate, [types.STR, -1]);

        this.btnMoneyIncrease.on(Laya.Event.CLICK, this, this.onPropertyAllocate, [types.MNY, 1]);
        this.btnMoneyReduce.on(Laya.Event.CLICK, this, this.onPropertyAllocate, [types.MNY, -1]);

        this.inputCharm.on(Laya.Event.INPUT, this, this.onPropertyAllocateInput, [types.CHR]);
        this.inputIntelligence.on(Laya.Event.INPUT, this, this.onPropertyAllocateInput, [types.INT]);
        this.inputStrength.on(Laya.Event.INPUT, this, this.onPropertyAllocateInput, [types.STR]);
        this.inputMoney.on(Laya.Event.INPUT, this, this.onPropertyAllocateInput, [types.MNY]);
        [this.inputCharm, this.inputIntelligence, this.inputStrength, this.inputMoney].forEach(input => input.maxChars = 0);
        this.inputSpirit = new Laya.TextInput();
        this.inputSpirit.type = 'number';
        this.inputSpirit.maxChars = 0;
        this.inputSpirit.width = 370;
        this.inputSpirit.height = 110;
        this.inputSpirit.fontSize = 80;
        this.inputSpirit.font = 'SimHei';
        this.inputSpirit.color = '#ffffff';
        this.inputSpirit.align = 'center';
        this.inputSpirit.skin = 'images/border/up@3x.png';
        this.inputSpirit.text = '5';
        this.inputSpirit.on(Laya.Event.INPUT, this, this.onPropertyAllocateInput, [types.SPR]);
        const spiritRow = new Laya.Box();
        spiritRow.width = 1000;
        spiritRow.height = 130;
        const spiritLabel = new Laya.Label();
        spiritLabel.text = '精神力';
        spiritLabel.fontSize = 50;
        spiritLabel.font = 'SimHei';
        spiritLabel.color = '#ffffff';
        spiritLabel.x = 183;
        spiritLabel.y = 35;
        spiritRow.addChild(spiritLabel);
        this.inputSpirit.x = 580;
        this.inputSpirit.y = 10;
        spiritRow.addChild(this.inputSpirit);
        this.boxCharm.parent.addChild(spiritRow);
        spiritRow.y = 4;

        const selectAll = ({currentTarget: item}) => { item.text=''; };
        this.inputCharm.on(Laya.Event.MOUSE_DOWN, this, selectAll);
        this.inputIntelligence.on(Laya.Event.MOUSE_DOWN, this, selectAll);
        this.inputStrength.on(Laya.Event.MOUSE_DOWN, this, selectAll);
        this.inputMoney.on(Laya.Event.MOUSE_DOWN, this, selectAll);
        this.inputSpirit.on(Laya.Event.MOUSE_DOWN, this, selectAll);

        this.btnRandomAllocate.label = '一键作弊：全属性 999999';
        this.btnRandomAllocate.on(Laya.Event.CLICK, this, this.cheat);
        this.btnNext.on(Laya.Event.CLICK, this, this.next);

        this.listSelectedTalents.renderHandler = Laya.Handler.create(this, this.renderTalent, null, false);
    }

    #types;
    #propertyPoints;
    #propertyAllocate;
    #propertyAllocateLimit;

    init({talents}) {
        this.listSelectedTalents.array = talents;
        const replace = core.remake(talents.map(talent => talent.id));
        if(replace.length > 0) {
            $$event('message', [replace.map(v => ['F_TalentReplace', v])]);
        }
        this.#propertyPoints = 0;
        this.#propertyAllocateLimit = [-Number.MAX_VALUE, Number.MAX_VALUE];
        this.labLeftPropertyPoint.text = '自由分配';
        this.#propertyAllocate = {
            [this.#types.CHR]: 0,
            [this.#types.INT]: 0,
            [this.#types.STR]: 0,
            [this.#types.MNY]: 0,
            [this.#types.SPR]: 5,
        }
        this.updateAllocate();
    }

    next() {
        $ui.switchView(
            UI.pages.TRAJECTORY,
            {
                propertyAllocate: this.#propertyAllocate,
                talents: this.listSelectedTalents.array,
                enableExtend: true,
            }
        );
    }

    get total() {
        return this.#propertyAllocate[this.#types.CHR]
            +  this.#propertyAllocate[this.#types.INT]
            +  this.#propertyAllocate[this.#types.STR]
            +  this.#propertyAllocate[this.#types.MNY];
    }

    updateAllocate() {
        const charm = this.#propertyAllocate[this.#types.CHR];
        const intelligence = this.#propertyAllocate[this.#types.INT];
        const strength = this.#propertyAllocate[this.#types.STR];
        const money = this.#propertyAllocate[this.#types.MNY];

        this.inputCharm.text = ''+charm;
        this.inputIntelligence.text = ''+intelligence;
        this.inputStrength.text = ''+strength;
        this.inputMoney.text = ''+money;
        this.inputSpirit.text = ''+this.#propertyAllocate[this.#types.SPR];

        this.labLeftPropertyPoint.text = '自由分配';

        this.btnCharmIncrease.disabled = this.btnCharmIncrease.gray = false;
        this.btnCharmReduce.disabled = this.btnCharmReduce.gray = false;
        this.btnIntelligenceIncrease.disabled = this.btnIntelligenceIncrease.gray = false;
        this.btnIntelligenceReduce.disabled = this.btnIntelligenceReduce.gray = false;
        this.btnStrengthIncrease.disabled = this.btnStrengthIncrease.gray = false;
        this.btnStrengthReduce.disabled = this.btnStrengthReduce.gray = false;
        this.btnMoneyIncrease.disabled = this.btnMoneyIncrease.gray = false;
        this.btnMoneyReduce.disabled = this.btnMoneyReduce.gray = false;


    }

    check(left, right, value) {
        if (value < left) return false;
        if (value > right) return false;
        return true;
    }

    random() { this.cheat(); }

    onPropertyAllocate(type, value) {
        this.#propertyAllocate[type] += Number(value);
        this.updateAllocate();
    }

    onPropertyAllocateInput(type, inputItem) {
        const value = Number(inputItem.text);
        if (Number.isFinite(value)) {
            this.#propertyAllocate[type] = value;
        }
        this.updateAllocate();
    }

    cheat() {
        for (const type of [this.#types.CHR, this.#types.INT, this.#types.STR, this.#types.MNY]) {
            this.#propertyAllocate[type] = 999999;
        }
        this.#propertyAllocate[this.#types.SPR] = 999999;
        this.updateAllocate();
    }

    renderTalent(box) {
        const dataSource = box.dataSource;

        const labTitle = box.getChildByName("labTitle");
        const grade1 = box.getChildByName("grade1");
        const grade2 = box.getChildByName("grade2");
        const grade3 = box.getChildByName("grade3");
        const grade4 = box.getChildByName("grade4");
        const labDescription = box.getChildByName("labDescription");

        labTitle.text = dataSource.name;
        labDescription.text = dataSource.description;
        switch (dataSource.grade) {
            case 1:
                grade1.visible = true;
                grade2.visible = false;
                grade3.visible = false;
                grade4.visible = false;
                break;
            case 2:
                grade1.visible = false;
                grade2.visible = true;
                grade3.visible = false;
                grade4.visible = false;
                break;
            case 3:
                grade1.visible = false;
                grade2.visible = false;
                grade3.visible = true;
                grade4.visible = false;
                break;
            case 4:
                grade1.visible = false;
                grade2.visible = false;
                grade3.visible = false;
                grade4.visible = true;
                break;
            default:
                grade1.visible = false;
                grade2.visible = false;
                grade3.visible = false;
                grade4.visible = false;
                break;
        }
    }
}