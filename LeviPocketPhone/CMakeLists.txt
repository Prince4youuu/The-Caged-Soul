cmake_minimum_required(VERSION 3.22)
project(levi_pocketphone LANGUAGES CXX)
set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_POSITION_INDEPENDENT_CODE ON)
include(FetchContent)
FetchContent_Declare(preloader_android GIT_REPOSITORY https://github.com/LiteLDev/preloader-android.git GIT_TAG 0.2.2 SOURCE_SUBDIR cmake/preloader-sdk)
FetchContent_Declare(nlohmann_json GIT_REPOSITORY https://github.com/nlohmann/json.git GIT_TAG v3.11.3)
FetchContent_Declare(boost_pfr GIT_REPOSITORY https://github.com/boostorg/pfr.git GIT_TAG boost-1.88.0)
FetchContent_Declare(magic_enum GIT_REPOSITORY https://github.com/Neargye/magic_enum.git GIT_TAG v0.9.7)
FetchContent_Declare(fmt GIT_REPOSITORY https://github.com/fmtlib/fmt.git GIT_TAG 11.2.0)
set(FMT_DOC OFF CACHE BOOL "" FORCE)
set(FMT_TEST OFF CACHE BOOL "" FORCE)
set(FMT_INSTALL OFF CACHE BOOL "" FORCE)
FetchContent_MakeAvailable(preloader_android nlohmann_json boost_pfr magic_enum fmt)

# The preloader SDK source is the repository root (not cmake/preloader-sdk).
# Build its runtime target so NativeMod::current() and lifecycle symbols resolve.
if(NOT TARGET preloader)
    add_subdirectory("${preloader_android_SOURCE_DIR}" "${CMAKE_BINARY_DIR}/_preloader_android")
endif()
FetchContent_GetProperties(preloader_android)
add_library(levi_pocketphone SHARED src/main.cpp src/PocketPhone.cpp)
target_include_directories(levi_pocketphone PRIVATE src "${preloader_android_SOURCE_DIR}/include")
target_compile_options(levi_pocketphone PRIVATE -fvisibility=hidden -fvisibility-inlines-hidden)
target_link_options(levi_pocketphone PRIVATE "-Wl,-z,max-page-size=16384")
find_library(log-lib log REQUIRED)
target_link_libraries(levi_pocketphone PRIVATE ${log-lib} nlohmann_json::nlohmann_json Boost::pfr magic_enum::magic_enum fmt::fmt)
if(TARGET preloader)
 target_link_libraries(levi_pocketphone PRIVATE preloader)
else()
 target_link_options(levi_pocketphone PRIVATE "-Wl,--unresolved-symbols=ignore-all")
endif()
configure_file(manifest.json.in "${CMAKE_CURRENT_BINARY_DIR}/manifest.json" @ONLY)
add_custom_target(levi_package
 COMMAND ${CMAKE_COMMAND} -E rm -rf "${CMAKE_CURRENT_BINARY_DIR}/package"
 COMMAND ${CMAKE_COMMAND} -E make_directory "${CMAKE_CURRENT_BINARY_DIR}/package/pocketphone"
 COMMAND ${CMAKE_COMMAND} -E copy "$<TARGET_FILE:levi_pocketphone>" "${CMAKE_CURRENT_BINARY_DIR}/package/pocketphone/liblevi_pocketphone.so"
 COMMAND ${CMAKE_COMMAND} -E copy "${CMAKE_CURRENT_BINARY_DIR}/manifest.json" "${CMAKE_CURRENT_BINARY_DIR}/package/pocketphone/manifest.json"
 COMMAND ${CMAKE_COMMAND} -E copy "${CMAKE_CURRENT_SOURCE_DIR}/icon.svg" "${CMAKE_CURRENT_BINARY_DIR}/package/pocketphone/icon.svg"
 COMMAND ${CMAKE_COMMAND} -E chdir "${CMAKE_CURRENT_BINARY_DIR}/package" ${CMAKE_COMMAND} -E tar cf "${CMAKE_CURRENT_BINARY_DIR}/pocketphone-0.1.0-${CMAKE_ANDROID_ARCH_ABI}.levipack" --format=zip pocketphone
 DEPENDS levi_pocketphone VERBATIM)
