class MainScene extends Phaser.Scene {
    constructor() {
        super('MainScene');
        this.choices = ['roche', 'papier', 'ciseau'];
        this.labels = {
            roche: 'Roche',
            papier: 'Papier',
            ciseau: 'Ciseau'
        };
        this.playerScore = 0;
        this.computerScore = 0;
        this.roundLocked = false;
    }

    preload() {
        this.load.image('roche', 'roche.png');
        this.load.image('papier', 'papier.png');
        this.load.image('ciseau', 'ciseau.png');
    }

    create() {
        const { width, height } = this.scale;
        this.cameras.main.setBackgroundColor('#0a2240');

        // Fond intérieur de l'interface
        this.add.rectangle(width / 2, height / 2, width - 36, height - 36, 0x0d335d, 0.84)
            .setStrokeStyle(2, 0x8fe2ff, 0.3);

        // Titre Principal
        this.add.text(width / 2, 40, 'Roche Papier Ciseau', {
            fontSize: '38px',
            fontStyle: 'bold',
            color: '#f0fbff'
        }).setOrigin(0.5);

        // Sous-titre descriptif
        this.add.text(width / 2, 75, 'Choisis avec les cartes ou les touches R, P, C', {
            fontSize: '16px',
            color: '#a3daff'
        }).setOrigin(0.5);

        // Zone du Score
        this.scoreText = this.add.text(width / 2, 105, this.getScoreLabel(), {
            fontSize: '26px',
            fontStyle: 'bold',
            color: '#ddf4ff'
        }).setOrigin(0.5);

        // Construction de l'Arène (Ajustée et compacte)
        this.createArena(width, height);

        // Zone des Résultats du Duel (Parfaitement centrée verticalement)
        this.resultText = this.add.text(width / 2, 320, 'Lance le duel', {
            fontSize: '34px',
            fontStyle: 'bold',
            color: '#ffe8b0'
        }).setOrigin(0.5);

        this.subResultText = this.add.text(width / 2, 355, 'Premier round en attente', {
            fontSize: '18px',
            color: '#9bd6ff'
        }).setOrigin(0.5);

        // Zone des Cartes de Choix
        this.createChoiceCards(width, height - 20);

       

        // Bouton Recommencer
        this.createResetButton(width, height - 20);

        
    }

    createArena(width, height) {
        const topY = 205; // Remonté pour laisser respirer le milieu
        const panelWidth = 240;
        const panelHeight = 115; // Moins haut pour éviter d'écraser le reste

        // Boîtes des joueurs
        this.add.rectangle(width * 0.25, topY +20, panelWidth, panelHeight, 0x0f3d6d, 0.72)
            .setStrokeStyle(2, 0x7ad2ff, 0.45);
        this.add.rectangle(width * 0.75, topY+20, panelWidth, panelHeight, 0x0f3d6d, 0.72)
            .setStrokeStyle(2, 0x7ad2ff, 0.45);

        // Titres des panneaux (Placés juste au-dessus des boîtes)
        this.add.text(width * 0.25, topY - 55, 'JOUEUR', {
            fontSize: '18px',
            fontStyle: 'bold',
            color: '#9ad9ff'
        }).setOrigin(0.5);

        this.add.text(width * 0.75, topY - 55, 'ORDINATEUR', {
            fontSize: '18px',
            fontStyle: 'bold',
            color: '#9ad9ff'
        }).setOrigin(0.5);

        // Images des mains (Centrées dans les boîtes)
        this.playerHand = this.add.image(width * 0.25, topY +10, 'roche')
            .setScale(0.45)
            .setAlpha(0.35)
            .setTint(0x9fcfff);

        this.computerHand = this.add.image(width * 0.75, topY + 10, 'roche')
            .setScale(0.45)
            .setFlipX(true)
            .setAlpha(0.35)
            .setTint(0x9fcfff);

        // Choix textuels (Placés juste en-dessous des boîtes)
        this.playerChoiceText = this.add.text(width * 0.25, topY + 100, '-', {
            fontSize: '20px',
            color: '#d9f1ff'
        }).setOrigin(0.5);

        this.computerChoiceText = this.add.text(width * 0.75, topY + 100, '-', {
            fontSize: '20px',
            color: '#d9f1ff'
        }).setOrigin(0.5);
    }

    createChoiceCards(width, height) {
        const y = height - 140; 
        const spacing = 180;
        const startX = width / 2 - spacing;

        this.choices.forEach((choice, index) => {
            const x = startX + index * spacing;
            const card = this.add.container(x, y);

            const frame = this.add.rectangle(0, 0, 130, 95, 0x134578, 0.95)
                .setStrokeStyle(2, 0x95dfff, 0.85)
                .setInteractive({ useHandCursor: true });

            const image = this.add.image(0, -10, choice).setScale(0.20);

            const label = this.add.text(0, 30, this.labels[choice], {
                fontSize: '16px',
                fontStyle: 'bold',
                color: '#ebf8ff'
            }).setOrigin(0.5);

            const glow = this.add.rectangle(0, 0, 138, 103, 0x87deff, 0)
                .setStrokeStyle(2, 0xbaf0ff, 0)
                .setBlendMode(Phaser.BlendModes.ADD);

            frame.on('pointerover', () => {
                frame.setFillStyle(0x1a62a8, 1);
                glow.setFillStyle(0x90e1ff, 0.08);
                glow.setStrokeStyle(2, 0xbaf0ff, 0.75);
                card.setScale(1.05);
            });

            frame.on('pointerout', () => {
                frame.setFillStyle(0x134578, 0.95);
                glow.setFillStyle(0x87deff, 0);
                glow.setStrokeStyle(2, 0xbaf0ff, 0);
                card.setScale(1);
            });

            frame.on('pointerdown', () => {
                this.playRound(choice);
            });

            card.add([glow, frame, image, label]);
        });
    }

    createResetButton(width, height) {
        const btnY = height - 32;

        const resetBg = this.add.rectangle(width / 2, btnY, 150, 32, 0x13487d)
            .setStrokeStyle(2, 0x8fe2ff, 0.7)
            .setInteractive({ useHandCursor: true });

        this.add.text(width / 2, btnY, 'Recommencer', {
            fontSize: '14px',
            fontStyle: 'bold',
            color: '#eefaff'
        }).setOrigin(0.5);

        resetBg.on('pointerover', () => resetBg.setFillStyle(0x1c68b2));
        resetBg.on('pointerout', () => resetBg.setFillStyle(0x13487d));
        resetBg.on('pointerdown', () => {
            this.playerScore = 0;
            this.computerScore = 0;
            this.roundLocked = false;
            this.scoreText.setText(this.getScoreLabel());
            this.playerChoiceText.setText('-');
            this.computerChoiceText.setText('-');
            this.resultText.setText('Nouvelle partie');
            this.resultText.setColor('#ffe8b0');
            this.subResultText.setText('Aucun round joué');
            this.subResultText.setColor('#9bd6ff');

            this.playerHand.setTexture('roche').setAlpha(0.35).setTint(0x9fcfff).setScale(0.45);
            this.computerHand.setTexture('roche').setAlpha(0.35).setTint(0x9fcfff).setScale(0.45).setFlipX(true);
        });
    }

    playRound(playerChoice) {
        if (this.roundLocked) {
            return;
        }

        this.roundLocked = true;
        const computerChoice = Phaser.Utils.Array.GetRandom(this.choices);

        this.playerHand.clearTint();
        this.computerHand.clearTint();

        this.playerChoiceText.setText(this.labels[playerChoice]);
        this.computerChoiceText.setText('...');
        this.resultText.setText('Ordinateur...');
        this.resultText.setColor('#c7ecff');
        this.subResultText.setText('Résolution du round');

        this.playerHand.setTexture(playerChoice).setAlpha(1).setScale(0.45);
        this.computerHand.setAlpha(0.15).setScale(0.45).setFlipX(true);

        this.tweens.add({
            targets: this.playerHand,
            scale: 0.52,
            duration: 200,
            yoyo: true,
            ease: 'Quad.easeOut'
        });

        this.time.delayedCall(450, () => {
            this.computerHand.setTexture(computerChoice).setAlpha(1).setScale(0.45).setFlipX(true);
            this.computerChoiceText.setText(this.labels[computerChoice]);

            this.tweens.add({
                targets: this.computerHand,
                scale: 0.52,
                duration: 200,
                yoyo: true,
                ease: 'Quad.easeOut'
            });

            const result = this.computeResult(playerChoice, computerChoice);
            this.applyResult(result, playerChoice, computerChoice);
            this.roundLocked = false;
        });
    }

    applyResult(result, playerChoice, computerChoice) {
        const playerLabel = this.labels[playerChoice];
        const computerLabel = this.labels[computerChoice];

        if (result === 'win') {
            this.playerScore += 1;
            this.resultText.setText('Victoire');
            this.resultText.setColor('#7fffd0');
            this.subResultText.setText(`${playerLabel} bat ${computerLabel}`);
            this.subResultText.setColor('#95ffd7');
        } else if (result === 'lose') {
            this.computerScore += 1;
            this.resultText.setText('Défaite');
            this.resultText.setColor('#ffb2b2');
            this.subResultText.setText(`${computerLabel} bat ${playerLabel}`);
            this.subResultText.setColor('#ffc2c2');
        } else {
            this.resultText.setText('Égalité');
            this.resultText.setColor('#ffe8b0');
            this.subResultText.setText('Même choix des deux côtés');
            this.subResultText.setColor('#ffe8b0');
        }

        this.scoreText.setText(this.getScoreLabel());
    }

    computeResult(playerChoice, computerChoice) {
        if (playerChoice === computerChoice) {
            return 'draw';
        }

        const wins = {
            roche: 'ciseau',
            papier: 'roche',
            ciseau: 'papier'
        };

        return wins[playerChoice] === computerChoice ? 'win' : 'lose';
    }

    getScoreLabel() {
        return `Score - Toi: ${this.playerScore} | Ordinateur: ${this.computerScore}`;
    }
}

const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: 800,
    height: 600,
    backgroundColor: '#0a2b56',
    scene: MainScene,
    pixelArt: true,
    antialias: false,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    }
};

const game = new Phaser.Game(config);