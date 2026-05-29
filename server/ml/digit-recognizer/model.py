import torch
from torch import nn

class MNISTModel(nn.Module):

    def __init__(self):
        super(MNISTModel, self).__init__()

        # 卷积层
        self.conv_layers = nn.Sequential(

            # 第一层卷积
            nn.Conv2d(
                in_channels=1,      # 灰度图1通道
                out_channels=32,    # 输出32个特征图
                kernel_size=3,      # 3x3卷积核
                padding=1
            ),

            nn.ReLU(),

            # 最大池化
            nn.MaxPool2d(
                kernel_size=2,
                stride=2
            ),

            # 第二层卷积
            nn.Conv2d(
                in_channels=32,
                out_channels=64,
                kernel_size=3,
                padding=1
            ),

            nn.ReLU(),

            # 第二次池化
            nn.MaxPool2d(
                kernel_size=2,
                stride=2
            )
        )

        # 全连接层
        self.fc_layers = nn.Sequential(

            nn.Flatten(),

            nn.Linear(
                64 * 7 * 7,
                128
            ),

            nn.ReLU(),

            nn.Linear(
                128,
                10
            ),

            nn.LogSoftmax(dim=1)
        )

    def forward(self, x):

        # 卷积部分
        x = self.conv_layers(x)

        # 全连接部分
        x = self.fc_layers(x)

        return x