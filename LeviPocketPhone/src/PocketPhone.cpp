#include "PocketPhone.hpp"
#include <pl/ModMenu.hpp>
#include <array>
#include <vector>
#include <span>
namespace pocketphone {
namespace {
constexpr std::string_view ID="pocketphone";
constexpr std::array<std::string_view,6> names={"AI Chat","Instagram","YouTube","YT Music","Chrome","Anime"};
constexpr std::array<std::string_view,6> urls={"chatgpt.com","instagram.com","youtube.com","music.youtube.com","google.com","crunchyroll.com"};
}
PocketPhone& PocketPhone::instance(){ static PocketPhone value; return value; }
PocketPhone::PocketPhone():mSelf(*ll::mod::NativeMod::current()){}
bool PocketPhone::load(){
 mSelf.getLogger().info("Registering PocketPhone module");
 pl::modmenu::ModuleBuilder("pocketphone","PocketPhone")
  .description("Minecraft-style virtual phone HUD. Apps are simulated as in-game web panels.")
  .modId(std::string(ID)).defaultEnabled(true)
  .onToggle([this](std::string_view,bool value){mEnabled=value;if(!value){mOpen=false;pl::modmenu::submitDrawCommands(ID,std::span<const pl::modmenu::DrawCommand>{});}else draw();})
  .config("show_status","Show status bar",pl::modmenu::ConfigType::Toggle,"true")
  .registerModule();
 registerControls();
 return true;
}
void PocketPhone::registerControls(){
 pl::modmenu::ButtonBuilder("pocketphone_open","PocketPhone").moduleId(std::string(ID)).modId(std::string(ID)).label("PHONE")
  .behavior(pl::modmenu::ButtonBehavior::Toggle).defaultVisible(true)
  .onEvent([this](std::string_view,pl::modmenu::ButtonEvent event,float value){if(event==pl::modmenu::ButtonEvent::StateChanged||event==pl::modmenu::ButtonEvent::Click){mOpen=value>0.5f;draw();}})
  .registerButton();
 for(int i=0;i<6;i++){
  pl::modmenu::ButtonBuilder("pocketphone_app_"+std::to_string(i),std::string(names[i])).moduleId(std::string(ID)).modId(std::string(ID)).label(std::string(names[i]))
   .behavior(pl::modmenu::ButtonBehavior::Click).defaultVisible(false)
   .onEvent([this,i](std::string_view,pl::modmenu::ButtonEvent e,float){if(e==pl::modmenu::ButtonEvent::Click)openApp(i);}).registerButton();
 }
 pl::modmenu::ButtonBuilder("pocketphone_home","Phone Home").moduleId(std::string(ID)).modId(std::string(ID)).label("HOME")
  .behavior(pl::modmenu::ButtonBehavior::Click).defaultVisible(false)
  .onEvent([this](std::string_view,pl::modmenu::ButtonEvent e,float){if(e==pl::modmenu::ButtonEvent::Click){mPage=0;draw();}}).registerButton();
}
void PocketPhone::openApp(int index){if(index<0||index>=6)return;mPage=index+1;mAddress="https://"+std::string(urls[index]);draw();}
void PocketPhone::draw(){
 if(!mEnabled||!mOpen){pl::modmenu::submitDrawCommands(ID,{});return;}
 std::vector<pl::modmenu::DrawCommand> c;
 auto rect=[&](float x,float y,float w,float h,unsigned color){pl::modmenu::DrawCommand d{};d.type=pl::modmenu::DrawCommandType::RectFilled;d.x=x;d.y=y;d.w=w;d.h=h;d.color=color;c.push_back(d);};
 auto txt=[&](float x,float y,std::string s,float size,unsigned color){pl::modmenu::DrawCommand d{};d.type=pl::modmenu::DrawCommandType::Text;d.x=x;d.y=y;d.text=std::move(s);d.size=size;d.color=color;c.push_back(d);};
 rect(24,48,292,390,0xF0141B2B);rect(32,56,276,374,0xFF202B40);rect(32,56,276,30,0xFF101725);
 txt(43,64,"POCKETPHONE",15,0xFFFFFFFF);txt(260,64,"100%",11,0xFF8FE3B0);
 if(mPage==0){
  txt(48,104,"Your phone. Your game.",17,0xFFFFFFFF);txt(48,130,"Choose an app shortcut:",11,0xFFB8C5DA);
  for(int i=0;i<6;i++){int col=i%2,row=i/2;float x=48+col*126,y=158+row*76;rect(x,y,112,62,0xFF33415B);txt(x+12,y+12,std::string(names[i]),13,0xFFFFFFFF);txt(x+12,y+34,"OPEN",10,0xFF91D6FF);}
  txt(48,406,"Use PHONE to close this panel",10,0xFF9EADC4);
 }else{
  txt(48,104,std::string(names[mPage-1]),17,0xFFFFFFFF);rect(44,130,252,28,0xFF111827);txt(52,138,mAddress,10,0xFFB9D5F4);
  txt(48,184,"Simulated in-game app screen",15,0xFFFFFFFF);txt(48,210,"This is a native HUD mock interface.",11,0xFFB8C5DA);
  txt(48,232,"It does not load the real website or",11,0xFFB8C5DA);txt(48,250,"run installed APKs inside Minecraft.",11,0xFFB8C5DA);
  txt(48,380,"Use HOME to return to launcher",10,0xFF9EADC4);
 }
 pl::modmenu::submitDrawCommands(ID,c);
}
bool PocketPhone::enable(){mEnabled=true;draw();return true;}
bool PocketPhone::disable(){mEnabled=false;mOpen=false;pl::modmenu::submitDrawCommands(ID,{});return true;}
bool PocketPhone::unload(){pl::modmenu::unregisterButton("pocketphone_open");pl::modmenu::unregisterButton("pocketphone_home");for(int i=0;i<6;i++)pl::modmenu::unregisterButton("pocketphone_app_"+std::to_string(i));pl::modmenu::unregisterModule(ID);pl::modmenu::submitDrawCommands(ID,{});return true;}
}
