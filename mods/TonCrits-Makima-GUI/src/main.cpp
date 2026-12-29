#include <pl/Mod.hpp>
#include <pl/ModMenu.hpp>
#include <string_view>

namespace {
constexpr std::string_view kModuleId = "toncrits.makima.gui";
constexpr std::string_view kPanelButton = "toncrits.makima.panel";
constexpr std::string_view kServersButton = "toncrits.makima.servers";
constexpr std::string_view kSettingsButton = "toncrits.makima.settings";
}

class TonCritsMakimaGui {
public:
    static TonCritsMakimaGui& instance() {
        static TonCritsMakimaGui value;
        return value;
    }

    TonCritsMakimaGui() : self(*ll::mod::NativeMod::current()) {}
    ll::mod::NativeMod& getSelf() const { return self; }

    bool load() {
        getSelf().getLogger().info("TonCrits Makima GUI loaded");
        return true;
    }

    bool enable() {
        const bool module = pl::modmenu::ModuleBuilder(
                std::string(kModuleId), "TonCrits • Makima GUI")
            .modId(getSelf().getId())
            .description("Red/black Makima-themed Mod Menu controls.")
            .defaultEnabled(true)
            .config("slow_motion", "Slow character motion",
                    pl::modmenu::ConfigType::Toggle, "true")
            .config("show_servers", "Show server shortcuts",
                    pl::modmenu::ConfigType::Toggle, "true")
            .config("opacity", "Panel opacity",
                    pl::modmenu::ConfigType::SliderInt, "88", "20", "100")
            .registerModule();

        if (!module) return false;

        const bool panel = pl::modmenu::ButtonBuilder(
                std::string(kPanelButton), "Makima GUI")
            .moduleId(std::string(kModuleId))
            .label("M")
            .behavior(pl::modmenu::ButtonBehavior::Toggle)
            .stylePreset(pl::modmenu::ButtonStylePreset::Accent)
            .styleColors(0xE51B2BU, 0xFFB32632U, 0xCC651018U)
            .textColor(0xFFFFFFFFU)
            .activeTextColor(0xFFFFFFFFU)
            .onEvent([](std::string_view, pl::modmenu::ButtonEvent, float) {})
            .registerButton();

        const bool servers = pl::modmenu::ButtonBuilder(
                std::string(kServersButton), "Server shortcuts")
            .moduleId(std::string(kModuleId))
            .label("SG")
            .behavior(pl::modmenu::ButtonBehavior::Click)
            .stylePreset(pl::modmenu::ButtonStylePreset::Accent)
            .styleColors(0xE51B2BU, 0xFFB32632U, 0xCC651018U)
            .textColor(0xFFFFFFFFU)
            .onEvent([](std::string_view, pl::modmenu::ButtonEvent, float) {})
            .registerButton();

        const bool settings = pl::modmenu::ButtonBuilder(
                std::string(kSettingsButton), "Makima settings")
            .moduleId(std::string(kModuleId))
            .label("⚙")
            .behavior(pl::modmenu::ButtonBehavior::Click)
            .stylePreset(pl::modmenu::ButtonStylePreset::Accent)
            .styleColors(0xE51B2BU, 0xFFB32632U, 0xCC651018U)
            .textColor(0xFFFFFFFFU)
            .onEvent([](std::string_view, pl::modmenu::ButtonEvent, float) {})
            .registerButton();

        return panel && servers && settings;
    }

    bool disable() {
        pl::modmenu::unregisterButton(std::string(kPanelButton));
        pl::modmenu::unregisterButton(std::string(kServersButton));
        pl::modmenu::unregisterButton(std::string(kSettingsButton));
        pl::modmenu::unregisterModule(std::string(kModuleId));
        return true;
    }

    bool unload() {
        disable();
        return true;
    }

private:
    ll::mod::NativeMod& self;
};

PL_REGISTER_MOD(TonCritsMakimaGui, TonCritsMakimaGui::instance())
