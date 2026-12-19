#pragma once
#include <pl/Mod.hpp>
#include <string>
#include <string_view>
namespace pocketphone {
class PocketPhone {
public:
 static PocketPhone& instance();
 PocketPhone();
 ll::mod::NativeMod& getSelf() const { return mSelf; }
 bool load(); bool enable(); bool disable(); bool unload();
private:
 ll::mod::NativeMod& mSelf;
 bool mEnabled=false, mOpen=false;
 int mPage=0;
 std::string mAddress="https://chatgpt.com";
 void draw();
 void openApp(int index);
 void registerControls();
};
}
