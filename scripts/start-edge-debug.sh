#!/bin/bash

# Edge DevTools MCP - 启动Edge调试模式脚本

echo "正在启动Edge浏览器调试模式..."

# 默认参数
PORT=${EDGE_DEBUG_PORT:-9222}
USER_DATA_DIR=${EDGE_USER_DATA_DIR:-"./edge-debug-data"}
HEADLESS=${EDGE_HEADLESS:-false}

# 检测操作系统
if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    # Windows
    EDGE_PATHS=(
        "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe"
        "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
    )
    EDGE_EXEC=""

    for path in "${EDGE_PATHS[@]}"; do
        if [[ -f "$path" ]]; then
            EDGE_EXEC="$path"
            break
        fi
    done

    if [[ -z "$EDGE_EXEC" ]]; then
        echo "错误: 找不到Edge浏览器安装路径"
        exit 1
    fi

    ARGS="--remote-debugging-port=$PORT --user-data-dir=\"$USER_DATA_DIR\""

    if [[ "$HEADLESS" == "true" ]]; then
        ARGS="$ARGS --headless"
    fi

    echo "启动命令: $EDGE_EXEC $ARGS"
    "$EDGE_EXEC" $ARGS

elif [[ "$OSTYPE" == "darwin" ]]; then
    # macOS
    EDGE_EXEC="/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"

    if [[ ! -f "$EDGE_EXEC" ]]; then
        echo "错误: 找不到Edge浏览器，请确认已安装Microsoft Edge"
        exit 1
    fi

    ARGS="--remote-debugging-port=$PORT --user-data-dir=\"$USER_DATA_DIR\""

    if [[ "$HEADLESS" == "true" ]]; then
        ARGS="$ARGS --headless"
    fi

    echo "启动命令: $EDGE_EXEC $ARGS"
    "$EDGE_EXEC" $ARGS

else
    # Linux
    EDGE_PATHS=(
        "/usr/bin/microsoft-edge"
        "/usr/bin/microsoft-edge-stable"
        "/opt/microsoft/msedge/msedge"
    )
    EDGE_EXEC=""

    for path in "${EDGE_PATHS[@]}"; do
        if [[ -f "$path" ]]; then
            EDGE_EXEC="$path"
            break
        fi
    done

    if [[ -z "$EDGE_EXEC" ]]; then
        echo "错误: 找不到Edge浏览器安装路径"
        echo "请确保已安装Microsoft Edge或手动指定EDGE_PATH环境变量"
        exit 1
    fi

    ARGS="--remote-debugging-port=$PORT --user-data-dir=\"$USER_DATA_DIR\""

    if [[ "$HEADLESS" == "true" ]]; then
        ARGS="$ARGS --headless"
    fi

    echo "启动命令: $EDGE_EXEC $ARGS"
    "$EDGE_EXEC" $ARGS
fi

echo "Edge浏览器调试模式已启动"
echo "调试端口: $PORT"
echo "用户数据目录: $USER_DATA_DIR"