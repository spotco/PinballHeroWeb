import { FlxPoint, Vector3D, FlxBar, FlxG } from '../flixel/index.js';
import { GameObject } from '../GameObject.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';
import { GoldPickup } from '../gameobjs/GoldPickup.js';
import { RotateFadeParticle } from '../particles/RotateFadeParticle.js';
import { GameEngineState } from '../GameEngineState.js';

export class BaseEnemyGameObject extends GameObject {
	constructor() {
		super();
		this.loadGraphic(Resource.SLIME1);
		this._battling_heros = [];
		this._hitpoints = 5;
		this._aoe = 1;
		this._healthbar = null;
		this._actual_position = new FlxPoint();
		this._first_battle_tick = false;
		this._attack_anim_ct = 0;
		this._attack_anim_ct_max = 20;
		this._attack_random_dir = new Vector3D();
	}

	get_max_hitpoints() { return 5; }
	get_gold_drop() { return 5; }
	get_damage() { return 1; }

	init() {
		this.reset(0, 0);
		this._hitpoints = this.get_max_hitpoints();
		this._battling_heros.length = 0;
		this._aoe = 1;
		this._healthbar = null;
		this._first_battle_tick = false;
		this._attack_anim_ct = 0;
		return this;
	}

	setAOE(count) {
		this._aoe = count;
	}

	should_remove(g) {
		return this._hitpoints <= 0;
	}

	get_name() {
		return 'Monster';
	}

	do_remove(g) {
		if (this._healthbar != null) g._healthbars.remove(this._healthbar);
		this._healthbar = null;
		this.kill();
		if (this.get_max_hitpoints() > 10) FlxG.play(Resource.SFX_BOSS_ENTER);
		g._chatmanager.push_message(this.get_name() + ' has been slain!');

		for (let i = 0; i < this.get_gold_drop(); i++) {
			GameEngineState.cons(GoldPickup, g._game_objects).init(
				this.get_center().x + Util.float_random(-10, 10),
				this.get_center().y + Util.float_random(-10, 10)
			);
		}
		for (let i = 0; i < 10; i++) {
			GameEngineState.particle_cons(RotateFadeParticle, g._particles)
				.init(
					this.get_center().x + Util.float_random(-this.width / 2, this.width / 2),
					this.get_center().y + Util.float_random(-this.height / 2, this.height / 2)
				)
				.p_set_scale(Util.float_random(1.2, 1.8))
				.p_set_delay(Util.float_random(0, 20));
		}
		FlxG.play(Resource.SFX_EXPLOSION);
	}

	update_health_bar(g) {
		if (this._hitpoints >= this.get_max_hitpoints()) return;
		if (this._healthbar == null) {
			this._healthbar = new FlxBar(0, 0, FlxBar.FILL_LEFT_TO_RIGHT, this.width, 6, this, '_hitpoints', 0, this.get_max_hitpoints());
			this._healthbar.cameras = [g._gamecamera];
			g._healthbars.add(this._healthbar);
		}
		this._healthbar.trackParent(0, 0);
	}

	game_update(g) {
		this.update_health_bar(g);

		for (let i = this._battling_heros.length - 1; i >= 0; i--) {
			if (!this._battling_heros[i].alive) this._battling_heros.splice(i, 1);
		}

		for (let j = 0; j < g._player_balls.members.length; j++) {
			const itr_playerball = g._player_balls.members[j];
			if (itr_playerball && itr_playerball.alive && this.is_hit_game_object(itr_playerball)) {
				if (itr_playerball._battling_enemies.indexOf(this) === -1) {
					this._battling_heros.push(itr_playerball);
					itr_playerball._battling_enemies.push(this);
				}
			}
		}

		if (this._battling_heros.length > 0) {
			const attack_this_frame = this.attack_animation_update();

			if (attack_this_frame) {
				let count = 0;
				for (let i = this._battling_heros.length - 1; i >= 0; i--) {
					this._battling_heros[i]._hitpoints -= this.get_damage();
					const hfp = new Vector3D(
						this._battling_heros[i].get_center().x - this.get_center().x,
						this._battling_heros[i].get_center().y - this.get_center().y
					);
					hfp.scaleBy(0.75);
					if (this._battling_heros[i]._hitpoints <= 0) {
						this._battling_heros[i]._death_cause = this.get_name() + ' has defeated ' + this._battling_heros[i].get_name() + '.';
					}

					GameEngineState.particle_cons(RotateFadeParticle, g._particles)
						.init(
							this.get_center().x + hfp.x + Util.float_random(-3, 3),
							this.get_center().y + hfp.y + Util.float_random(-3, 3)
						)
						.p_set_scale(Util.float_random(0.8, 1));

					count++;
					if (count >= this._aoe) {
						break;
					}
				}
			}
			this.play('attack');
		} else {
			this.play('stand');
			this._attack_anim_ct = Util.float_random(this._attack_anim_ct_max - 4, this._attack_anim_ct_max + 4);
			this._first_battle_tick = false;
			this._attack_anim_ct = 0;
		}
	}

	set_centered_position(x, y) {
		this._actual_position.x = x;
		this._actual_position.y = y;
		return super.set_centered_position(x, y);
	}

	attack_animation_update() {
		if (this._attack_anim_ct <= 0) {
			this._attack_anim_ct = Util.float_random(this._attack_anim_ct_max - 4, this._attack_anim_ct_max + 4);
			if (!this._first_battle_tick && this._battling_heros.length > 0) {
				const tar_hero = this._battling_heros[0];
				this._attack_random_dir = Util.normalized(tar_hero.velocity.x, tar_hero.velocity.y);
				this._attack_random_dir.scaleBy(8);
				this._first_battle_tick = true;
			} else {
				this._attack_random_dir = Util.normalized(Util.float_random(-1, 1), Util.float_random(-1, 1));
				this._attack_random_dir.scaleBy(4);
			}
			return true;
		} else {
			this._attack_anim_ct--;
			const theta = (1 - (this._attack_anim_ct / this._attack_anim_ct_max)) * Math.PI;
			super.set_centered_position(
				this._actual_position.x + Math.sin(theta) * this._attack_random_dir.x * 7,
				this._actual_position.y + Math.sin(theta) * this._attack_random_dir.y * 7
			);
			return false;
		}
	}
}
