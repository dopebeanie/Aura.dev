local encoding = require 'encoding'
local imgui = require 'imgui'
local inicfg = require 'inicfg'
encoding.default = 'CP1251'
u8 = encoding.UTF8
local inicfg = require("inicfg")
local vkeys = require 'vkeys'

font = renderCreateFont('Arial', 8, 5)

if not doesDirectoryExist('moonloader/config') then
	createDirectory('moonloader/config')
end

local conf = {
	main = {
		state = false
	},
	guns = {
		m4 = false,
		ak47 = false,
		mp5 = false,
		colt17 = false,
		uzi = false,
		tec9 = false,
		crifle = false,
		srifle = false,
		deagle = false,
		molotov = false,
		grenade = false,
		detonator = false,
		shotgun = false,
		nitestick = false,
		knife = false,
		bat = false,
		shovel = false,
		katana = false,
		chainsaw = false,
		silencedpistol = false,
		sawedoffshotgun = false,
		combatshotgun = false,
		ammo = false
	},
	food = {
		wbottle = false,
		beans = false,
		milk = false,
		burger = false,
		pizza = false,
		sprunk = false,
		burrito = false,
		dryrat = false,
		applejuice = false,
		orangejuice = false,
		fishproducts = false,
		dump = false,
		apple = false,
		grilmeat = false,
		rawmeat = false,
		becon = false
	},
	medicines = {
		bndg = false,
		morphine = false,
		preliever = false,
		antibiotics = false,
		medchest = false,
		militarymedchest = false,
		warmer = false,
		adrenalin = false,
		saline = false,
		bloodbag = false
	},
	storage = {
		box = false,
		stash = false,
		chest = false,
		demounted = false,
		comblock = false,
		masterkey = false
	},
	vehicle = {
		canister = false,
		wheel = false,
		battery = false,
		spares = false,
		spraycan = false
	},
	other = {
		smallbackpack = false,
		faer = false,
		keycard = false,
		mediumbackpack = false,
		largebackpack = false,
		verylargebackpack = false,
		armourtactic = false,
		armourarmy = false,
		helmet = false,
		clothes = false,
		map = false,
		gps = false,
		toiletpaper = false,
		toolkit = false,
		scrap = false,
		clock = false
	}
}

local ini = inicfg.load(conf, 'rend.ini')

window = imgui.ImBool(false)

function main()
	while not isSampAvailable() do wait(0) end wait(1)
	sampRegisterChatCommand('rend', function()
	 	window.v = not window.v
		imgui.Process = window.v
	end)
	sampAddChatMessage('{FFA500}[Aura.dev Render]{ffffff} Скрипт успешно загружен. Автор: {80bcff}Aura.dev', color)
	sampAddChatMessage('{FFA500}[Aura.dev Render]{ffffff} Активация: {80bcff}/rend', color)
	while true do wait(0)
			if not sampIsChatInputActive() then
				if not sampIsDialogActive() then
					if isKeyJustPressed(vkeys.VK_X) then
							if window then
								imgui.Process = false
								window.v = false
							end
					end
				end
			end
			if ini.main.state then
					for _, v in pairs(getAllObjects()) do
							if isObjectOnScreen(v) then
									local _, x, y, z = getObjectCoordinates(v)
									local x1, y1 = convert3DCoordsToScreen(x,y,z)
									local model = getObjectModel(v)
									local x2,y2,z2 = getCharCoordinates(PLAYER_PED)
									local x10, y10 = convert3DCoordsToScreen(x2,y2,z2)
									local distance = string.format("%.1f", getDistanceBetweenCoords3d(x, y, z, x2, y2, z2))
									local distance1 = getDistanceBetweenCoords3d(x, y, z, x2, y2, z2)
									if distance1 >= 1.3 then
									if ini.guns.m4 then
										if model == 356 then
											renderFontDrawText(font,"{80BCFF}M4 | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.ak47 then
										if model == 355 then
											renderFontDrawText(font,"{80BCFF}AK47 | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.mp5 then
										if model == 353 then
											renderFontDrawText(font,"{80BCFF}MP5 | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.colt17 then
										if model == 346 then
											renderFontDrawText(font,"{80BCFF}Colt17 | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.uzi then
										if model == 352 then
											renderFontDrawText(font,"{80BCFF}Uzi | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.tec9 then
										if model == 372 then
											renderFontDrawText(font,"{80BCFF}Tec9 | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.crifle then
										if model == 357 then
											renderFontDrawText(font,"{80BCFF}Country Rifle | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.srifle then
										if model == 358 then
											renderFontDrawText(font,"{80BCFF}Sniper Rifle | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.deagle then
										if model == 348 then
											renderFontDrawText(font,"{80BCFF}Desert Eagle | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.molotov then
										if model == 344 then
											renderFontDrawText(font,"{80BCFF}Коктейль молотова | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.grenade then
										if model == 342 then
											renderFontDrawText(font,"{80BCFF}Граната | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.detonator then
										if model == 364 then
											renderFontDrawText(font,"{80BCFF}Детонатор | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.shotgun then
										if model == 349 then
											renderFontDrawText(font,"{80BCFF}Shotgun | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.nitestick then
										if model == 334 then
											renderFontDrawText(font,"{80BCFF}Дубинка | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.knife then
										if model == 335 then
											renderFontDrawText(font,"{80BCFF}Нож | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.bat then
										if model == 336 then
											if isObjectAttached(model) == false then
												renderFontDrawText(font,"{80BCFF}Бита | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
											end
									end
									if ini.guns.shovel then
										if model == 337 then
											renderFontDrawText(font,"{80BCFF}Лопата | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.katana then
										if model == 339 then
											renderFontDrawText(font,"{80BCFF}Катана | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.chainsaw then
										if model == 341 then
											renderFontDrawText(font,"{80BCFF}Бензопила | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.silencedpistol then
										if model == 347 then
											renderFontDrawText(font,"{80BCFF}Silenced Pistol | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.sawedoffshotgun then
										if model == 351 then
											renderFontDrawText(font,"{80BCFF}Sawed-off Shotgun | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.combatshotgun then
										if model == 350 then
											renderFontDrawText(font,"{80BCFF}Combat Shotgun | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.guns.ammo then
										if model == 2040 then
											renderFontDrawText(font,"{80BCFF}Патроны | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									-------------
									if ini.food.wbottle then
										if model == 1509 then
											renderFontDrawText(font,"{80BCFF}Бутылка | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.food.beans then
										if model == 1666 then
											renderFontDrawText(font,"{80BCFF}Банка с бобами | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.food.milk then
										if model == 2856 then
											renderFontDrawText(font,"{80BCFF}Молоко | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.food.burger then
										if model == 2768 then
											renderFontDrawText(font,"{80BCFF}Бургер | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.food.pizza then
										if model == 2814 then
											renderFontDrawText(font,"{80BCFF}Пицца | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.food.sprunk then
										if model == 1546 then
											renderFontDrawText(font,"{80BCFF}Спранк | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.food.burrito then
										if model == 2769 then
											renderFontDrawText(font,"{80BCFF}Буррито | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.food.dryrat then
										if model == 2663 then
											renderFontDrawText(font,"{80BCFF}Сух. паек | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.food.applejuice then
										if model == 19564 then
											renderFontDrawText(font,"{80BCFF}Яблочный сок | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.food.orangejuice then
										if model == 19563 then
											renderFontDrawText(font,"{80BCFF}Апельсиновый сок | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.food.fishproducts then
										if model == 19566 then
											renderFontDrawText(font,"{80BCFF}Рыбные полуфабрикаты | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.food.dump then
										if model == 19565 then
											renderFontDrawText(font,"{80BCFF}Конфеты DUMP | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.food.apple then
										if model == 19576 or model == 19575 then
											renderFontDrawText(font,"{80BCFF}Яблоко | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.food.grilmeat then
										if model == 19882 then
											renderFontDrawText(font,"{80BCFF}Жареное мясо | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.food.rawmeat then
										if model == 19582 then
											renderFontDrawText(font,"{80BCFF}Сырое мясо | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.food.becon then
										if model == 19560 then
											renderFontDrawText(font,"{80BCFF}Бекон | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									-------------
									if ini.medicines.bndg then
										if model == 11748 then
											renderFontDrawText(font,"{80BCFF}Бинты | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.medicines.morphine then
										if model == 1578 then
											renderFontDrawText(font,"{80BCFF}Морфин | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.medicines.preliever then
										if model == 2709 then
											renderFontDrawText(font,"{80BCFF}Обезболивающее | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.medicines.antibiotics then
										if model == 1576 then
											renderFontDrawText(font,"{80BCFF}Антибиотики | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.medicines.medchest then
										if model == 11736 then
											renderFontDrawText(font,"{80BCFF}Аптечка | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.medicines.militarymedchest then
										if model == 11738 then
											renderFontDrawText(font,"{80BCFF}Военная аптечка | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.medicines.warmer then
										if model == 1577 then
											renderFontDrawText(font,"{80BCFF}Грелка | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.medicines.adrenalin then
										if model == 2711 then
											renderFontDrawText(font,"{80BCFF}Адреналин | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.medicines.saline then
										if model == 1575 then
											renderFontDrawText(font,"{80BCFF}Физраствор | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.medicines.bloodbag then
										if model == 1579 then
											renderFontDrawText(font,"{80BCFF}Пакет с кровью | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									-------------
									if ini.storage.box then
										if model == 2360 then
											renderFontDrawText(font,"{80BCFF}Ящик | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.storage.stash then
										if model == 964 then
											renderFontDrawText(font,"{80BCFF}Тайник | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.storage.chest then
										if model == 2361 then
											renderFontDrawText(font,"{80BCFF}Сундук | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.storage.demounted then
										if model == 1279 then
											renderFontDrawText(font,"{80BCFF}Разобранный ящик | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.storage.comblock then
										if model == 2922 then
											renderFontDrawText(font,"{80BCFF}Кодовый замок | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.storage.masterkey then
										if model == 18644 then
											renderFontDrawText(font,"{80BCFF}Отмычка | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									-------------
									if ini.vehicle.canister then
										if model == 1650 then
											renderFontDrawText(font,"{80BCFF}Канистра | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.vehicle.wheel then
										if model == 0 then
											renderFontDrawText(font,"{80BCFF}Колесо | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.vehicle.battery then
										if model == 19918 then
											renderFontDrawText(font,"{80BCFF}Аккумулятор | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.vehicle.spares then
										if model == 3016 then
											renderFontDrawText(font,"{80BCFF}Запчасти | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.vehicle.spraycan then
										if model == 365 then
											renderFontDrawText(font,"{80BCFF}Баллончик с краской | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									----------
									if ini.other.faer then
										if model == 1672 then
											renderFontDrawText(font,"{FF2222}Фаер | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.other.faer then
										if model == 19792 then
											renderFontDrawText(font,"{FF2222}Ключ-карта | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.other.smallbackpack then
										if model == 3026 then
											renderFontDrawText(font,"{80BCFF}Маленький рюкзак | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.other.mediumbackpack then
										if model == 371 then
											renderFontDrawText(font,"{80BCFF}Средний рюкзак | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.other.largebackpack then
										if model == 1310 then
											renderFontDrawText(font,"{80BCFF}Большой рюкзак | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.other.verylargebackpack then
										if model == 19559 then
											renderFontDrawText(font,"{80BCFF}Очень большой рюкзак | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.other.armourtactic then
										if model == 19142 then
											renderFontDrawText(font,"{80BCFF}Бронежилет тактический | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.other.armourarmy then
										if model == 19515 then
											renderFontDrawText(font,"{80BCFF}Бронежилет армейский | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.other.helmet then
										if model == 19141 then
											renderFontDrawText(font,"{80BCFF}Каска | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.other.clothes then
										if model == 2386 or model == 2384 then
											renderFontDrawText(font,"{80BCFF}Одежда | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.other.map then
										if model == 19167 then
											renderFontDrawText(font,"{80BCFF}Карта | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.other.gps then
										if model == 18875 then
											renderFontDrawText(font,"{80BCFF}GPS | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.other.toiletpaper then
										if model == 19873 then
											renderFontDrawText(font,"{80BCFF}Рулон туалетной бумаги | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.other.toolkit then
										if model == 19921 then
											renderFontDrawText(font,"{80BCFF}Набор инструментов | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.other.scrap then
										if model == 18634 then
											renderFontDrawText(font,"{80BCFF}Лом | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
									if ini.other.clock then
										if model == 2710 then
											renderFontDrawText(font,"{80BCFF}Часы | {FFFFFF}Расстояние:{80BCFF} "..distance, x1, y1, -1) end
									end
								end
							end
					end
			end
	end
end

state = imgui.ImBool(ini.main.state)

local guns = {
	 m4 = imgui.ImBool(ini.guns.m4),
	 ak47 = imgui.ImBool(ini.guns.ak47),
	 mp5 = imgui.ImBool(ini.guns.mp5),
	 colt17 = imgui.ImBool(ini.guns.colt17),
	 uzi = imgui.ImBool(ini.guns.uzi),
	 tec9 = imgui.ImBool(ini.guns.tec9),
	 crifle = imgui.ImBool(ini.guns.crifle),
	 srifle = imgui.ImBool(ini.guns.srifle),
	 deagle = imgui.ImBool(ini.guns.deagle),
	 molotov = imgui.ImBool(ini.guns.molotov),
	 grenade = imgui.ImBool(ini.guns.grenade),
	 detonator = imgui.ImBool(ini.guns.detonator),
	 shotgun = imgui.ImBool(ini.guns.shotgun),
	 nitestick = imgui.ImBool(ini.guns.nitestick),
	 knife = imgui.ImBool(ini.guns.knife),
	 bat = imgui.ImBool(ini.guns.bat),
	 shovel = imgui.ImBool(ini.guns.shovel),
	 katana = imgui.ImBool(ini.guns.katana),
	 chainsaw = imgui.ImBool(ini.guns.chainsaw),
	 silencedpistol = imgui.ImBool(ini.guns.silencedpistol),
	 sawedoffshotgun = imgui.ImBool(ini.guns.sawedoffshotgun),
	 combatshotgun = imgui.ImBool(ini.guns.combatshotgun),
	 ammo = imgui.ImBool(ini.guns.ammo)
}

food = {
	 wbottle = imgui.ImBool(ini.food.wbottle),
	 beans = imgui.ImBool(ini.food.beans),
	 milk = imgui.ImBool(ini.food.milk),
	 burger = imgui.ImBool(ini.food.burger),
	 pizza = imgui.ImBool(ini.food.pizza),
	 sprunk = imgui.ImBool(ini.food.sprunk),
	 burrito = imgui.ImBool(ini.food.burrito),
	 dryrat = imgui.ImBool(ini.food.dryrat),
	 applejuice = imgui.ImBool(ini.food.applejuice),
	 orangejuice = imgui.ImBool(ini.food.orangejuice),
	 dump = imgui.ImBool(ini.food.dump),
	 fishproducts = imgui.ImBool(ini.food.fishproducts),
	 apple = imgui.ImBool(ini.food.apple),
	 grilmeat = imgui.ImBool(ini.food.grilmeat),
	 rawmeat = imgui.ImBool(ini.food.rawmeat),
	 becon = imgui.ImBool(ini.food.becon)
}

med = {
	 bndg = imgui.ImBool(ini.medicines.bndg),
	 morphine = imgui.ImBool(ini.medicines.morphine),
	 preliever = imgui.ImBool(ini.medicines.preliever),
	 antibiotics = imgui.ImBool(ini.medicines.antibiotics),
	 medchest = imgui.ImBool(ini.medicines.medchest),
	 militarymedchest = imgui.ImBool(ini.medicines.militarymedchest),
	 warmer = imgui.ImBool(ini.medicines.warmer),
	 adrenalin = imgui.ImBool(ini.medicines.adrenalin),
	 saline = imgui.ImBool(ini.medicines.saline),
	 bloodbag = imgui.ImBool(ini.medicines.bloodbag)
}

storage = {
	 box = imgui.ImBool(ini.storage.box),
	 stash = imgui.ImBool(ini.storage.stash),
	 chest = imgui.ImBool(ini.storage.chest),
	 demounted = imgui.ImBool(ini.storage.demounted),
	 comblock = imgui.ImBool(ini.storage.comblock),
	 masterkey = imgui.ImBool(ini.storage.masterkey)
}

vehicle = {
	 canister = imgui.ImBool(ini.vehicle.canister),
	 wheel = imgui.ImBool(ini.vehicle.wheel),
	 battery = imgui.ImBool(ini.vehicle.battery),
	 spares = imgui.ImBool(ini.vehicle.spares),
	 spraycan = imgui.ImBool(ini.vehicle.spraycan)
}

other = {
	smallbackpack = imgui.ImBool(ini.other.smallbackpack),
	faer = imgui.ImBool(ini.other.faer),
	keycard = imgui.ImBool(ini.other.keycard),
	mediumbackpack = imgui.ImBool(ini.other.mediumbackpack),
	largebackpack = imgui.ImBool(ini.other.largebackpack),
	verylargebackpack = imgui.ImBool(ini.other.verylargebackpack),
	armourtactic = imgui.ImBool(ini.other.armourtactic),
	armourarmy = imgui.ImBool(ini.other.armourarmy),
	helmet = imgui.ImBool(ini.other.helmet),
	clothes = imgui.ImBool(ini.other.clothes),
	map = imgui.ImBool(ini.other.map),
	gps = imgui.ImBool(ini.other.gps),
	toiletpaper = imgui.ImBool(ini.other.toiletpaper),
	toolkit = imgui.ImBool(ini.other.toolkit),
	scrap = imgui.ImBool(ini.other.scrap),
	clock = imgui.ImBool(ini.other.clock)
}

----------------------------------------------------------------

global_scale = imgui.ImFloat(1.2)
local sx, sy = getScreenResolution()
function apply_custom_style()
    imgui.SwitchContext()
    local style = imgui.GetStyle()
    local colors = style.Colors
    local clr = imgui.Col
    local ImVec4 = imgui.ImVec4

    style.WindowRounding = 2.0
    style.WindowTitleAlign = imgui.ImVec2(0.5, 0.84)
    style.ChildWindowRounding = 2.0
    style.FrameRounding = 2.0
    style.ItemSpacing = imgui.ImVec2(5.0, 4.0)
    style.ScrollbarSize = 13.0
    style.ScrollbarRounding = 0
    style.GrabMinSize = 8.0
    style.GrabRounding = 1.0

    colors[clr.FrameBg]                = ImVec4(0.48, 0.16, 0.16, 0.54)
    colors[clr.FrameBgHovered]         = ImVec4(0.98, 0.26, 0.26, 0.40)
    colors[clr.FrameBgActive]          = ImVec4(0.98, 0.26, 0.26, 0.67)
    colors[clr.TitleBg]                = ImVec4(0.04, 0.04, 0.04, 1.00)
    colors[clr.TitleBgActive]          = ImVec4(0.48, 0.16, 0.16, 1.00)
    colors[clr.TitleBgCollapsed]       = ImVec4(0.00, 0.00, 0.00, 0.51)
    colors[clr.CheckMark]              = ImVec4(0.98, 0.26, 0.26, 1.00)
    colors[clr.SliderGrab]             = ImVec4(0.88, 0.26, 0.24, 1.00)
    colors[clr.SliderGrabActive]       = ImVec4(0.98, 0.26, 0.26, 1.00)
    colors[clr.Button]                 = ImVec4(0.98, 0.26, 0.26, 0.40)
    colors[clr.ButtonHovered]          = ImVec4(0.98, 0.26, 0.26, 1.00)
    colors[clr.ButtonActive]           = ImVec4(0.98, 0.06, 0.06, 1.00)
    colors[clr.Header]                 = ImVec4(0.98, 0.26, 0.26, 0.31)
    colors[clr.HeaderHovered]          = ImVec4(0.98, 0.26, 0.26, 0.80)
    colors[clr.HeaderActive]           = ImVec4(0.98, 0.26, 0.26, 1.00)
    colors[clr.Separator]              = colors[clr.Border]
    colors[clr.SeparatorHovered]       = ImVec4(0.75, 0.10, 0.10, 0.78)
    colors[clr.SeparatorActive]        = ImVec4(0.75, 0.10, 0.10, 1.00)
    colors[clr.ResizeGrip]             = ImVec4(0.98, 0.26, 0.26, 0.25)
    colors[clr.ResizeGripHovered]      = ImVec4(0.98, 0.26, 0.26, 0.67)
    colors[clr.ResizeGripActive]       = ImVec4(0.98, 0.26, 0.26, 0.95)
    colors[clr.TextSelectedBg]         = ImVec4(0.98, 0.26, 0.26, 0.35)
    colors[clr.Text]                   = ImVec4(1.00, 1.00, 1.00, 1.00)
    colors[clr.TextDisabled]           = ImVec4(0.50, 0.50, 0.50, 1.00)
    colors[clr.WindowBg]               = ImVec4(0.06, 0.06, 0.06, 0.94)
    colors[clr.ChildWindowBg]          = ImVec4(1.00, 1.00, 1.00, 0.00)
    colors[clr.PopupBg]                = ImVec4(0.08, 0.08, 0.08, 0.94)
    colors[clr.ComboBg]                = colors[clr.PopupBg]
    colors[clr.Border]                 = ImVec4(0.43, 0.43, 0.50, 0.50)
    colors[clr.BorderShadow]           = ImVec4(0.00, 0.00, 0.00, 0.00)
    colors[clr.MenuBarBg]              = ImVec4(0.14, 0.14, 0.14, 1.00)
    colors[clr.ScrollbarBg]            = ImVec4(0.02, 0.02, 0.02, 0.53)
    colors[clr.ScrollbarGrab]          = ImVec4(0.31, 0.31, 0.31, 1.00)
    colors[clr.ScrollbarGrabHovered]   = ImVec4(0.41, 0.41, 0.41, 1.00)
    colors[clr.ScrollbarGrabActive]    = ImVec4(0.51, 0.51, 0.51, 1.00)
    colors[clr.CloseButton]            = ImVec4(0.41, 0.41, 0.41, 0.50)
    colors[clr.CloseButtonHovered]     = ImVec4(0.98, 0.39, 0.36, 1.00)
    colors[clr.CloseButtonActive]      = ImVec4(0.98, 0.39, 0.36, 1.00)
    colors[clr.PlotLines]              = ImVec4(0.61, 0.61, 0.61, 1.00)
    colors[clr.PlotLinesHovered]       = ImVec4(1.00, 0.43, 0.35, 1.00)
    colors[clr.PlotHistogram]          = ImVec4(0.90, 0.70, 0.00, 1.00)
    colors[clr.PlotHistogramHovered]   = ImVec4(1.00, 0.60, 0.00, 1.00)
    colors[clr.ModalWindowDarkening]   = ImVec4(0.80, 0.80, 0.80, 0.35)
end
apply_custom_style()

function save()
	ini.main.state = state.v
	ini.guns.m4 = guns.m4.v
	ini.guns.ak47 = guns.ak47.v
	ini.guns.mp5 = guns.mp5.v
	ini.guns.uzi = guns.uzi.v
	ini.guns.tec9 = guns.tec9.v
	ini.guns.crifle = guns.crifle.v
	ini.guns.srifle = guns.srifle.v
	ini.guns.colt17 = guns.colt17.v
	ini.guns.molotov = guns.molotov.v
	ini.guns.grenade = guns.grenade.v
	ini.guns.deagle = guns.deagle.v
	ini.guns.detonator = guns.detonator.v
	ini.guns.shotgun = guns.shotgun.v
	ini.guns.nitestick = guns.nitestick.v
	ini.guns.knife = guns.knife.v
	ini.guns.bat = guns.bat.v
	ini.guns.shovel = guns.shovel.v
	ini.guns.katana = guns.katana.v
	ini.guns.silencedpistol = guns.silencedpistol.v
	ini.guns.sawedoffshotgun = guns.sawedoffshotgun.v
	ini.guns.combatshotgun = guns.combatshotgun.v
	ini.guns.ammo = guns.ammo.v
	-------------------------------------------------------
	ini.food.wbottle = food.wbottle.v
	ini.food.beans = food.beans.v
	ini.food.milk = food.milk.v
	ini.food.burger = food.burger.v
	ini.food.pizza = food.pizza.v
	ini.food.sprunk = food.sprunk.v
	ini.food.burrito = food.burrito.v
	ini.food.dryrat = food.dryrat.v
	ini.food.applejuice = food.applejuice.v
	ini.food.orangejuice = food.orangejuice.v
	ini.food.fishproducts = food.fishproducts.v
	ini.food.dump = food.dump.v
	ini.food.apple = food.apple.v
	ini.food.grilmeat = food.grilmeat.v
	ini.food.rawmeat = food.rawmeat.v
	ini.food.becon = food.becon.v
	-------------------------------------------------------
	ini.medicines.bndg = med.bndg.v
	ini.medicines.morphine = med.morphine.v
	ini.medicines.preliever = med.preliever.v
	ini.medicines.antibiotics = med.antibiotics.v
	ini.medicines.medchest = med.medchest.v
	ini.medicines.militarymedchest = med.militarymedchest.v
	ini.medicines.warmer = med.warmer.v
	ini.medicines.adrenalin = med.adrenalin.v
	ini.medicines.saline = med.saline.v
	ini.medicines.bloodbag = med.bloodbag.v
	-------------------------------------------------------
	ini.storage.box = storage.box.v
	ini.storage.stash = storage.stash.v
	ini.storage.chest = storage.chest.v
	ini.storage.demounted = storage.demounted.v
	ini.storage.comblock = storage.comblock.v
	ini.storage.masterkey = storage.masterkey.v
	-------------------------------------------------------
	ini.vehicle.canister = vehicle.canister.v
	ini.vehicle.wheel = vehicle.wheel.v
	ini.vehicle.battery = vehicle.battery.v
	ini.vehicle.spares = vehicle.spares.v
	ini.vehicle.spraycan = vehicle.spraycan.v
	-------------------------------------------------------
	ini.other.smallbackpack = other.smallbackpack.v
	ini.other.mediumbackpack = other.mediumbackpack.v
	ini.other.largebackpack = other.largebackpack.v
	ini.other.verylargebackpack = other.verylargebackpack.v
	ini.other.armourtactic = other.armourtactic.v
	ini.other.armourarmy = other.armourarmy.v
	ini.other.helmet = other.helmet.v
	ini.other.clothes = other.clothes.v
	ini.other.map = other.map.v
	ini.other.gps = other.gps.v
	ini.other.toiletpaper = other.toiletpaper.v
	ini.other.toolkit = other.toolkit.v
	ini.other.scrap = other.scrap.v
	ini.other.clock = other.clock.v
	ini.other.faer = other.faer.v
	ini.other.keycard = other.keycard.v
	inicfg.save(ini, 'rend.ini')
end
function imgui.OnDrawFrame()
	imgui.SetNextWindowPos(imgui.ImVec2(sx/2, sy/2), imgui.Cond.FirstUseEver, imgui.ImVec2(0.5, 0.5))
	imgui.SetNextWindowSize(imgui.ImVec2(700*global_scale.v, 500*global_scale.v))

	imgui.Begin(u8"Aura.dev Render", window, imgui.WindowFlags.NoCollapse + imgui.WindowFlags.NoResize)
	imgui.Checkbox(u8'Статус скрипта', state)
	imgui.SameLine()
	imgui.PushStyleColor(imgui.Col.Text, imgui.ImVec4(1.00, 0.00, 0.00, 1.00))
	imgui.Spacing()
	imgui.SameLine()
	imgui.Spacing()
	imgui.SameLine()
	imgui.Spacing()
	imgui.SameLine()
	imgui.Spacing()
	imgui.SameLine()
	imgui.Text(u8'Вы можете закрыть это окно нажатием клавиши X')
	imgui.PopStyleColor(1)
	imgui.NewLine()
	if imgui.CollapsingHeader(u8'Оружие') then
	    imgui.Checkbox(u8'M4', guns.m4)
			imgui.Checkbox(u8'AK47', guns.ak47)
			imgui.Checkbox(u8'MP5', guns.mp5)
			imgui.Checkbox(u8'Colt17', guns.colt17)
			imgui.Checkbox(u8'Uzi', guns.uzi)
			imgui.Checkbox(u8'Tec9', guns.tec9)
			imgui.Checkbox(u8'Country Rifle', guns.crifle)
			imgui.Checkbox(u8'Sniper Rifle', guns.srifle)
			imgui.Checkbox(u8'Desert Eagle', guns.deagle)
			imgui.Checkbox(u8'Molotov', guns.molotov)
			imgui.Checkbox(u8'Grenade', guns.grenade)
			imgui.Checkbox(u8'Detonator', guns.detonator)
			imgui.Checkbox(u8'Shotgun', guns.shotgun)
			imgui.Checkbox(u8'Nitestick', guns.nitestick)
			imgui.Checkbox(u8'Knife', guns.knife)
			imgui.Checkbox(u8'Bat', guns.bat)
			imgui.Checkbox(u8'Shovel', guns.shovel)
			imgui.Checkbox(u8'Katana', guns.katana)
			imgui.Checkbox(u8'Silenced Colt', guns.silencedpistol)
			imgui.Checkbox(u8'Sawed-off Shotgun', guns.sawedoffshotgun)
			imgui.Checkbox(u8'Combat Shotgun', guns.combatshotgun)
			imgui.Checkbox(u8'Патроны', guns.ammo)
		save()
	end
	if imgui.CollapsingHeader(u8'Еда') then
			imgui.Checkbox(u8'Бутылка', food.wbottle)
			imgui.Checkbox(u8'Банка с бобами', food.beans)
			imgui.Checkbox(u8'Молоко', food.milk)
			imgui.Checkbox(u8'Бургер', food.burger)
			imgui.Checkbox(u8'Пицца', food.pizza)
			imgui.Checkbox(u8'Спранк', food.sprunk)
			imgui.Checkbox(u8'Буррито', food.burrito)
			imgui.Checkbox(u8'Сухой паек', food.dryrat)
			imgui.Checkbox(u8'Яблочный сок', food.applejuice)
			imgui.Checkbox(u8'Апельсиновый сок', food.orangejuice)
			imgui.Checkbox(u8'Рыбные полуфабрикаты', food.fishproducts)
			imgui.Checkbox(u8'Конфеты DUMP', food.dump)
			imgui.Checkbox(u8'Яблоко', food.apple)
			imgui.Checkbox(u8'Жареное мясо', food.grilmeat)
			imgui.Checkbox(u8'Сырое мясо', food.rawmeat)
			imgui.Checkbox(u8'Бекон', food.becon)
	end
	if imgui.CollapsingHeader(u8'Медикаменты') then
		 	imgui.Checkbox(u8'Бинты', med.bndg)
			imgui.Checkbox(u8'Морфин', med.morphine)
		 	imgui.Checkbox(u8'Обезболивающее', med.preliever)
		  imgui.Checkbox(u8'Антибиотики', med.antibiotics)
			imgui.Checkbox(u8'Аптечка', med.medchest)
			imgui.Checkbox(u8'Военная аптечка', med.militarymedchest)
			imgui.Checkbox(u8'Грелка', med.warmer)
			imgui.Checkbox(u8'Адреналин', med.adrenalin)
			imgui.Checkbox(u8'Физраствор', med.saline)
			imgui.Checkbox(u8'Пакет с кровью', med.bloodbag)
	end
	if imgui.CollapsingHeader(u8'Хранение предметов') then
			imgui.Checkbox(u8'Ящик', storage.box)
			imgui.Checkbox(u8'Тайник', storage.stash)
			imgui.Checkbox(u8'Сундук', storage.chest)
			imgui.Checkbox(u8'Разобранный ящик', storage.demounted)
			imgui.Checkbox(u8'Кодовый замок', storage.comblock)
			imgui.Checkbox(u8'Отмычка', storage.masterkey)
	end
	if imgui.CollapsingHeader(u8'Транспортные средства') then
			imgui.Checkbox(u8'Канистра', vehicle.canister)
			imgui.Checkbox(u8'Колесо', vehicle.wheel)
			imgui.Checkbox(u8'Аккумулятор', vehicle.battery)
			imgui.Checkbox(u8'Запчасти', vehicle.spares)
			imgui.Checkbox(u8'Баллончик с краской', vehicle.spraycan)
	end
	if imgui.CollapsingHeader(u8'Прочее') then
			imgui.Checkbox(u8'Маленький рюкзак', other.smallbackpack)
			imgui.Checkbox(u8'Средний рюкзак', other.mediumbackpack)
			imgui.Checkbox(u8'Большой рюкзак', other.largebackpack)
			imgui.Checkbox(u8'Очень большой рюкзак', other.verylargebackpack)
			imgui.Checkbox(u8'Бронежилет тактический', other.armourtactic)
			imgui.Checkbox(u8'Бронежилет армейский', other.armourarmy)
			imgui.Checkbox(u8'Каска', other.helmet)
			imgui.Checkbox(u8'Одежда', other.clothes)
			imgui.Checkbox(u8'Карта', other.map)
			imgui.Checkbox(u8'GPS', other.gps)
			imgui.Checkbox(u8'Рулон туалетной бумаги', other.toiletpaper)
			imgui.Checkbox(u8'Набор инструментов', other.toolkit)
			imgui.Checkbox(u8'Лом', other.scrap)
			imgui.Checkbox(u8'Часы', other.clock)
			imgui.Checkbox(u8'Фаер', other.faer)
			imgui.Checkbox(u8'Ключ-карта', other.keycard)
	end
	save()
	imgui.End()
end
