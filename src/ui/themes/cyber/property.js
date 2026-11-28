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

        const selectAll = ({currentTarget: item}) => { item.text=''; };
        this.inputCharm.on(Laya.Event.MOUSE_DOWN, this, selectAll);
        this.inputIntelligence.on(Laya.Event.MOUSE_DOWN, this, selectAll);
        this.inputStrength.on(Laya.Event.MOUSE_DOWN, this, selectAll);
        this.inputMoney.on(Laya.Event.MOUSE_DOWN, this, selectAll);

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
        this.labLeftPropertyPoint.text = this.#propertyPoints;
        this.#propertyAllocate = {
            [this.#types.CHR]: 0,
            [this.#types.INT]: 0,
            [this.#types.STR]: 0,
            [this.#types.MNY]: 0,
        }
        this.updateAllocate();
    }

    next() {
        const left = this.#propertyPoints - this.total;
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

        this.labLeftPropertyPoint.text = '自由分配';

        this.btnCharmIncrease.disabled = this.btnCharmIncrease.gray = false;
        this.btnCharmReduce.disabled = this.btnCharmReduce.gray = false;
        this.btnIntelligenceIncrease.disabled = this.btnIntelligenceIncrease.gray = false;
        this.btnIntelligenceReduce.disabled = this.btnIntelligenceReduce.gray = false;
        this.btnStrengthIncrease.disabled = this.btnStrengthIncrease.gray = false;
        this.btnStrengthReduce.disabled = this.btnStrengthReduce.gray = false;
        this.btnMoneyIncrease.disabled = this.btnMoneyIncrease.gray = false;
        this.btnMoneyReduce.disabled = this.btnMoneyReduce.gray = false;

        if (this.total >= this.#propertyPoints) {
            this.btnCharmIncrease.disabled = this.btnCharmIncrease.gray = true;
            this.btnIntelligenceIncrease.disabled = this.btnIntelligenceIncrease.gray = true;
            this.btnStrengthIncrease.disabled = this.btnStrengthIncrease.gray = true;
            this.btnMoneyIncrease.disabled = this.btnMoneyIncrease.gray = true;
        } else if (this.total <= 0) {
            this.btnCharmReduce.disabled = this.btnCharmReduce.gray = true;
            this.btnIntelligenceReduce.disabled = this.btnIntelligenceReduce.gray = true;
            this.btnStrengthReduce.disabled = this.btnStrengthReduce.gray = true;
            this.btnMoneyReduce.disabled = this.btnMoneyReduce.gray = true;
        }

        if (charm <= this.#propertyAllocateLimit[0]) {
            this.btnCharmReduce.disabled = this.btnCharmReduce.gray = true;
        } else if (charm >= this.#propertyAllocateLimit[1]) {
            this.btnCharmIncrease.disabled = this.btnCharmIncrease.gray = true;
        }

        if (intelligence <= this.#propertyAllocateLimit[0]) {
            this.btnIntelligenceReduce.disabled = this.btnIntelligenceReduce.gray = true;
        } else if (intelligence >= this.#propertyAllocateLimit[1]) {
            this.btnIntelligenceIncrease.disabled = this.btnIntelligenceIncrease.gray = true;
        }

        if (strength <= this.#propertyAllocateLimit[0]) {
            this.btnStrengthReduce.disabled = this.btnStrengthReduce.gray = true;
        } else if (strength >= this.#propertyAllocateLimit[1]) {
            this.btnStrengthIncrease.disabled = this.btnStrengthIncrease.gray = true;
        }

        if (money <= this.#propertyAllocateLimit[0]) {
            this.btnMoneyReduce.disabled = this.btnMoneyReduce.gray = true;
        } else if (money >= this.#propertyAllocateLimit[1]) {
            this.btnMoneyIncrease.disabled = this.btnMoneyIncrease.gray = true;
        }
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
        $$event('message', ['已启用作弊：初始属性已设为 999999']);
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