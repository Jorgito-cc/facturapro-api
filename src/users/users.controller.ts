import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';

@ApiTags('Users')
@ApiBearerAuth('JWT-auth')
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Solo admin puede ver todos los usuarios
  @Get()
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Listar todos los usuarios (Solo Admin)' })
  @ApiResponse({ status: 200, description: 'Lista completa de usuarios.' })
  @ApiResponse({ status: 403, description: 'Prohibido - Requiere rol de administrador.' })
  findAll() {
    return this.usersService.findAll();
  }

  // Solo admin puede ver estadísticas
  @Get('stats')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Obtener estadísticas del sistema (Solo Admin)' })
  @ApiResponse({ status: 200, description: 'Estadísticas generales de usuarios y facturas.' })
  @ApiResponse({ status: 403, description: 'Prohibido - Requiere rol de administrador.' })
  getStats() {
    return this.usersService.getStats();
  }

  // Usuario puede ver su perfil, admin puede ver cualquiera
  @Get(':id')
  @ApiOperation({ summary: 'Obtener usuario por ID' })
  @ApiResponse({ status: 200, description: 'Información del usuario.' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  // Usuario puede actualizar su perfil
  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar datos de usuario' })
  @ApiResponse({ status: 200, description: 'Usuario actualizado exitosamente.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(id, updateUserDto);
  }

  // Solo admin puede eliminar usuarios
  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Eliminar usuario por ID (Solo Admin)' })
  @ApiResponse({ status: 200, description: 'Usuario eliminado correctamente.' })
  @ApiResponse({ status: 403, description: 'Prohibido - Requiere rol de administrador.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }
}
